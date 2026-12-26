import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { trapText } from '../src/v04/engine/content05';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { startRaid } from '../src/v04/engine/raid';
import { COMPONENTS, buyComponent, exportLayout, synergiesOf, type Component } from '../src/v04/engine/franchise';
import { FRANCHISE_TILE_IDS, type TileId } from '../src/v04/engine/types';
import { FranchiseEditor, SelectedPanel, TrayItem, synergyLinks } from '../src/v04/ui/FranchiseEditor';
import { FloorPlan } from '../src/v04/ui/FloorPlan';
import { BoardTileIcon, FranchiseTileIcon, v1ArtUrl } from '../src/v04/ui/art05';
import type { Act } from '../src/v04/ui/act';
import type { BoardTile } from '../src/v04/engine/dungeon';

const act: Act = () => {};
const EMOJI = /\p{Extended_Pictographic}/u;
const clean = (html: string) => { expect(EMOJI.test(html)).toBe(false); return html; };
const T = (kind: TileId, extra: Partial<BoardTile> = {}): BoardTile => ({ kind, level: 1, ...(kind === 'trap' ? { trap: 'spikes' as const } : {}), ...extra });
/** Dungeon 1 with every non-START tile a corridor except the standard minimums and `spec` (see the engine test). */
function board(spec: Record<number, BoardTile>, seed = 'ui-fr'): CompanyState {
  const c = { ...newCompany(seed), gold: 5000 };
  const d = c.dungeons[0]!;
  const all: Record<number, BoardTile> = { 5: T('campfire'), 6: T('campfire'), 7: T('shrine'), 8: T('shrine'), 9: T('vault'), 19: T('card_shrine'), 21: T('minion_room'), 22: T('minion_room'), 23: T('minion_room'), ...spec };
  const tiles = d.tiles.map((t, i) => (i === 0 ? t : all[i] ?? T('corridor')));
  const rooms: Record<string, string[]> = {};
  tiles.forEach((t, i) => { if (t.kind === 'minion_room') rooms[String(i)] = []; });
  return { ...c, dungeons: [{ ...d, tiles, rooms }] };
}
const editor = (c: CompanyState) => clean(renderToStaticMarkup(<FranchiseEditor start="edit" company={c} act={act} n={1} onClose={() => {}} />));

describe('FranchiseEditor', () => {
  it('renders a full-screen dialog with the allowance meter, tray, synergy list, check, reset and share fields', () => {
    const c = newCompany('ui-fr');
    const html = editor(c);
    expect(html).toContain('role="dialog"');
    expect(html).toContain('data-franchise-editor');
    expect(html).toContain('Remodel');
    expect(html).toMatch(/role="meter"[^>]*aria-valuemax="5"[^>]*aria-valuenow="0"/);
    expect(html).toContain('5 of 5 permits left');
    expect((html.match(/data-component="/g) ?? []).length).toBe(COMPONENTS.length);
    expect(html).toContain('Select an empty corridor on the plan');
    expect(html).toContain('Floor plan approved');
    // v0.9 Remodel: Reset is the "Standard floor plan" designed plan; it is in use, so it cannot be chosen.
    expect(html).toMatch(/<button[^>]*data-design="standard"[^>]*disabled=""/);
    expect(html).toContain('In use');
    expect(html).toContain(`value="${exportLayout(c.dungeons[0]!)}"`);
    expect(html).toContain('Apply a layout code');
    expect(html).not.toContain('locked while this dungeon is being raided');
  });
  it('every slot after START is a tappable edit button; START is not', () => {
    const html = editor(newCompany('ui-fr'));
    expect((html.match(/<button[^>]*class="v5-node [^"]*v8-slot/g) ?? []).length).toBe(23);
    // v0.12: the Renovate panel's shape buttons are toggles too; count the floor plan's own slots.
    expect((html.match(/aria-pressed="false"[^>]*class="v5-node [^"]*v8-slot/g) ?? []).length).toBe(23);
    expect(html).toMatch(/<div[^>]*class="v5-node v5-tile-start[^"]*v8-slot/);
  });
  it('shows live synergies as glowing tiles, gold links and a list with their effects', () => {
    const c = board({ 12: T('trap'), 13: T('trap'), 14: T('minion_room'), 15: T('vault') });
    const html = editor(c);
    expect(html).toContain('data-synergy="chain_reaction"');
    expect(html).toContain('data-synergy="security_detail"');
    expect(html).toContain('Chain Reaction');
    expect(html).toContain(`${trapText('spikes').name} + ${trapText('spikes').name}`); // v0.9: tile names, never slot numbers
    expect((html.match(/fill="url\(#v1-synergy-thread\)"/g) ?? []).length).toBe(synergyLinks(c.dungeons[0]!, synergiesOf(c.dungeons[0]!)).length); // doc 48 B3: a thread per link
    expect((html.match(/v8-glow/g) ?? []).length).toBe(4);
    expect(html).toContain('supervisor income +4%');
  });
  it('shows bought components, the spent allowance and an enabled Reset', () => {
    const c = buyComponent(board({}), 1, 'furnace', 14);
    const html = editor(c);
    expect(html).toContain('2 of 5 permits left');
    expect(html).toMatch(/aria-valuenow="3"/);
    expect(html).not.toMatch(/<button[^>]*data-design="standard"[^>]*disabled=""/);
  });
  it('locks editing while the dungeon is raided', () => {
    const html = editor(startRaid(newCompany('ui-fr'), 1));
    expect(html).toContain('locked while this dungeon is being raided');
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Apply layout<\/button>/);
  });
  it('lists validation problems when a plan breaks a rule', () => {
    const c = board({ 1: T('campfire'), 5: T('corridor') });
    const html = editor(c);
    expect(html).toContain('role="alert"');
    expect(html).toContain('No campfire or shrine in the 2 slots after START');
    expect(html).toContain('v8-problem');
  });
});

describe('tray and selected tile', () => {
  const component = (id: string) => COMPONENTS.find(x => x.id === id)! as Component;
  it('a tray item shows its price and is enabled only for a selected corridor it can afford', () => {
    const c = board({});
    const d = c.dungeons[0]!;
    const off = clean(renderToStaticMarkup(<TrayItem company={c} d={d} component={component('furnace')} slot={null} locked={false} onBuy={() => {}} />));
    expect(off).toContain('disabled=""');
    expect(off).toContain('3 permits');
    expect(off).toContain('Furnace');
    const on = clean(renderToStaticMarkup(<TrayItem company={c} d={d} component={component('trap:fire_jet')} slot={14} locked={false} onBuy={() => {}} />));
    expect(on).not.toContain('disabled=""');
    const broke = buyComponent(buyComponent(c, 1, 'furnace', 14), 1, 'records', 15);
    const pricey = clean(renderToStaticMarkup(<TrayItem company={{ ...broke, gold: 0 }} d={broke.dungeons[0]!} component={component('memo')} slot={16} locked={false} onBuy={() => {}} />));
    expect(pricey).toContain('gold');
    expect(pricey).toContain('Not enough gold');
  });
  it('the selected panel offers remove (with the refund) and fit-out for rooms and traps', () => {
    const c = buyComponent(board({}), 1, 'trap:spikes', 14);
    const t = c.dungeons[0]!.tiles[14]!;
    const html = clean(renderToStaticMarkup(<SelectedPanel company={c} onOp={() => {}} n={1} slot={14} tile={t} locked={false} onDone={() => {}} />));
    expect(html).toContain('Remove · back 2 permits');
    expect(html).toContain('Fit out Lv 2');
    expect(html).toContain('bought for 2 permits');
    const kit = clean(renderToStaticMarkup(<SelectedPanel company={c} onOp={() => {}} n={1} slot={9} tile={c.dungeons[0]!.tiles[9]!} locked={false} onDone={() => {}} />));
    expect(kit).toContain('standard equipment');
    expect(kit).not.toContain('Fit out');
    const corridor = clean(renderToStaticMarkup(<SelectedPanel company={c} onOp={() => {}} n={1} slot={16} tile={c.dungeons[0]!.tiles[16]!} locked={false} onDone={() => {}} />));
    expect(corridor).not.toContain('Remove');
    expect(corridor).toContain('buy a component below');
  });
});

describe('FloorPlan edit mode and special-room icons', () => {
  it('without edit props the plan renders exactly as before (no edit classes)', () => {
    const c = newCompany('ui-fr');
    const html = renderToStaticMarkup(<FloorPlan company={c} d={c.dungeons[0]!} follow={false} />);
    expect(html).not.toMatch(/v8-(slot|selected|glow|problem|link)/); // v0.8 board legibility adds its own v8b- and v8-ash classes
    expect(html).not.toContain('aria-pressed');
  });
  it('marks the selected slot and draws the special rooms as doc 48 chits without emoji', () => {
    const c = board({ 14: T('furnace'), 15: T('break_room'), 16: T('records') });
    const html = clean(renderToStaticMarkup(<FloorPlan company={c} d={c.dungeons[0]!} follow={false} edit={{ selected: 14, onSlot: () => {} }} />));
    expect(html).toContain('v8-selected');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('Edit Furnace (selected)');
    for (const id of FRANCHISE_TILE_IDS) {
      // doc 48 B1 (PR #40): the round board chits; the CSS cup, cabinet and grate (`.v8-tile-icon[data-tile]`) are the fallback
      const chit = v1ArtUrl(`room_${id}`)!;
      expect(chit, id).toBeTruthy();
      expect(html).toContain(chit);
      expect(clean(renderToStaticMarkup(<BoardTileIcon id={id} />))).toContain(chit);
      expect(clean(renderToStaticMarkup(<FranchiseTileIcon id={id} />))).toContain(chit);
    }
  });
});
