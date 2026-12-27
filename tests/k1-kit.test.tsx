// @vitest-environment jsdom
// K1 (doc 78 §1.5): the Redesign v2 kit in React. A story test: every gallery screen renders without errors, and each
// component keeps the contract rooms rely on (classes the v2 CSS styles, accessible names, aria state, callbacks).
import { act as rAct, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Chip, DetailPanel, FootBar, ItemTile, KitBar, KitButton, KitDefend, kitMult, kitNum, ladderStep, LockChip, NextCard, Num, PaperTabs, PartnerChip, PlaceCard, PortraitCard, RARITY, ReadyCard, RoomHead, StreetHead, SheetBody, ExplainerCard, SoftWallLine,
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
    expect(b.getAttribute('aria-label')).toBe('Lv 21 M, Performance Bow, Mythic, worn by Rivet');
    expect(b.querySelector('.k-tile-lv')!.textContent).toBe('Lv 21');
    // WCAG 2.5.3 (S4's axe label-content-name-mismatch): the name starts with the visible text, spaces included
    const visible = b.querySelector('.k-tile-foot')!.textContent!.replace(/\s+/g, ' ').trim();
    expect(visible).toBe('Lv 21 M');
    expect(b.getAttribute('aria-label')!.startsWith(visible)).toBe(true);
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
    // K1 Phase 3 (one back pattern): under the GO bar the title bar draws no ‹ of its own; it names where Back goes and
    // the back stack (the bar's ‹ Back, the phone's Back, Escape) runs its onBack.
    expect(host.querySelector('.k-titlebar')!.getAttribute('data-back')).toBe('Town');
    expect(host.querySelector('.k-titlebar .k-back')).toBeNull();
    rAct(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }); expect(back).toHaveBeenCalledOnce();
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
  it('soft-wall line (doc 70 §3.6.2): copy, the ladder step, hidden while the next dungeon is shut', () => {
    const host = mount(<><SoftWallLine hours="3 h" next={5} /><SoftWallLine hours="2 h" next={3} /><SoftWallLine hours="1 h" next={9} nextOpen={false} /></>);
    expect([...host.querySelectorAll('.k-softwall')].map(l => l.textContent)).toEqual(['Each level now takes ~3 h · Dungeon 5 pays ×1,000', 'Each level now takes ~2 h · Dungeon 3 pays ×100']);
  });
  it('lock chips (doc 70 §3.6.4–5): grade, level and rank in one look', () => {
    const host = mount(<><LockChip kind="grade" grade="rare" dungeon={5} /><LockChip kind="level" cap={30} dungeon={3} /><LockChip kind="rank" cap={3} dungeon={5} /><LockChip what="Branch Offices open at" dungeon={4} /></>);
    expect([...host.querySelectorAll('.k-lockchip')].map(l => l.textContent)).toEqual(['Rare unlocks at Dungeon 5', 'Level cap 30 · rises at Dungeon 3', 'Rank cap 3 · rises at Dungeon 5', 'Branch Offices open at Dungeon 4']);
  });
  it('Ready card (doc 70 §3.6.6) and the Next card\'s done state', () => {
    const go = vi.fn();
    const host = mount(<><ReadyCard dungeon={5} onGo={go} /><ReadyCard dungeon={3} onGo={go} /><NextCard done title="A good place to stop." /></>);
    const ready = [...host.querySelectorAll('.k-next.k-ready .k-next-t')].map(t => t.textContent);
    expect(ready).toEqual(['Ready for Dungeon 5 · it pays ×1,000', 'Ready for Dungeon 3 · it pays ×100']);
    click(host.querySelector('.k-next.k-ready')); expect(go).toHaveBeenCalledOnce();
    expect(host.querySelector('.k-next.is-done')!.textContent).toContain('All caught up');
  });
  it('partner chip (doc 70 §3.4): held, before the first sale, before Dungeon 5', () => {
    const open = vi.fn();
    const host = mount(<><PartnerChip held={34} bonusPct={102} onOpen={open} /><PartnerChip held={0} bonusPct={0} offer={34} /><PartnerChip held={0} bonusPct={0} open={false} /></>);
    expect([...host.querySelectorAll('.k-partners')].map(b => b.textContent)).toEqual(['Partners 34 · +102%', 'Partners 0 · offer +34', 'Investors: D5']);
    expect(host.querySelector('.k-partners')!.getAttribute('aria-label')).toBe('Partners 34 · +102%. Open Silent Partners');
    click(host.querySelector('.k-partners')); expect(open).toHaveBeenCalledOnce();
  });
  it('numbers (doc 70 §3.6.1): K … Dc, then aa from 1e36, suffix drawn heavier; ladder steps', () => {
    expect([999, 9_999, 15_000, 1.5e6, 1.5e9, 1.5e12, 1.5e15, 1.5e18, 1.5e33, 1.5e36, 2.5e39, 999_999].map(kitNum))
      .toEqual(['999', '9,999', '15K', '1.5M', '1.5B', '1.5T', '1.5Qa', '1.5Qi', '1.5Dc', '1.5aa', '2.5ab', '1M']);
    expect(kitMult(1000)).toBe('×1,000');
    expect([2, 3, 4, 13, 14, 26, 27, 52, 53].map(ladderStep)).toEqual([100, 100, 1000, 1000, 100, 100, 10, 10, 1.42]);
    const host = mount(<Num value={4.2e6} />);
    expect(host.querySelector('.k-n')!.textContent).toBe('4.2M');
    expect(host.querySelector('.k-sfx')!.textContent).toBe('M');
  });
  it('SheetBody and ExplainerCard: why line, content, one primary, Got it fires', () => {
    const done = vi.fn();
    const host = mount(<><SheetBody why="Why it matters." primary={<KitButton variant="primary">Collect</KitButton>} secondary={<KitButton variant="outline">Later</KitButton>}><p>Body</p></SheetBody>
      <ExplainerCard onDone={done}>Ranks unlock new rooms.</ExplainerCard></>);
    expect(host.querySelector('.k-sheet-body .k-why')!.textContent).toBe('Why it matters.');
    expect(host.querySelectorAll('.k-sheet-body .k-sheet-act button')).toHaveLength(2);
    expect(host.querySelector('.k-explainer .k-next-k')!.textContent).toBe('New policy');
    click(host.querySelector('.k-explainer .k-btn--primary')); expect(done).toHaveBeenCalledOnce();
  });
  it('S7: heading level on RoomHead/StreetHead, StreetArrow count and disabled, a buy KitButton', () => {
    const next = vi.fn();
    const host = mount(<><StreetHead title="Main Street" /><RoomHead title="Crew" level={2} /><RoomHead title="Gear" />
      <StreetArrow dir="next" label="Next place, 3 to do" onClick={next} count={3} /><StreetArrow dir="prev" label="Previous place" onClick={next} disabled />
      <KitButton variant="buy">Collect</KitButton></>);
    expect([...host.querySelectorAll('.k-head .k-display')].map(h => h.tagName)).toEqual(['H2', 'H2', 'H1']);
    expect(host.querySelector('.k-arrow-count')!.textContent).toBe('3');
    const prev = host.querySelector('[data-dir="prev"]')!;
    expect(prev.getAttribute('aria-disabled')).toBe('true');
    click(prev); expect(next).not.toHaveBeenCalled();
    click(host.querySelector('[data-dir="next"]')); expect(next).toHaveBeenCalledOnce();
    expect(host.querySelector('.k-btn--buy')!.textContent).toBe('Collect');
  });
  it('S3: PortraitCard and ItemTile pass data attributes and overlay children through', () => {
    const host = mount(<><PortraitCard art="m.webp" name="Rivet" data-uid="m-7" aria-describedby="why" className="is-pinned"><span className="cr-stamp">Merger</span><span className="ds-sr">pinned</span></PortraitCard>
      <ItemTile art="b.webp" level={3} name="Bow" data-item="i-2"><span className="lock">L</span></ItemTile></>);
    const card = host.querySelector('.k-pcard')!;
    expect(card.getAttribute('data-uid')).toBe('m-7');
    expect(card.getAttribute('aria-describedby')).toBe('why');
    expect(card.classList.contains('is-pinned')).toBe(true);
    expect(card.querySelector('.cr-stamp')!.textContent).toBe('Merger');
    const tile = host.querySelector('.k-tile')!;
    expect(tile.getAttribute('data-item')).toBe('i-2');
    expect(tile.querySelector('.lock')).toBeTruthy();
    expect(tile.getAttribute('aria-label')).toBe('Lv 3 C, Bow, Common');
  });
  it('SoftWallLine line= renders E1b\'s sentence verbatim and nothing when empty', () => {
    const host = mount(<><SoftWallLine line="Each level now takes ~1 h · Dungeon 5 pays ×1,000" /><SoftWallLine line="Dungeon 5 pays ×1,000 — time to move on" /><SoftWallLine line="" /><SoftWallLine line={null} /></>);
    expect([...host.querySelectorAll('.k-softwall')].map(l => l.textContent)).toEqual(['Each level now takes ~1 h · Dungeon 5 pays ×1,000', 'Dungeon 5 pays ×1,000 — time to move on']);
    expect([...host.querySelectorAll('.k-softwall b')].map(b => b.textContent)).toEqual(['Dungeon 5 pays ×1,000', 'Dungeon 5 pays ×1,000']);
  });
});
