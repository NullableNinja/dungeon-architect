import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { station } from '../src/v04/engine/dungeon';
import { startRaid } from '../src/v04/engine/raid';
import { HEAT, switchDivision } from '../src/v04/engine/divisions';
import { DIVISION_TILE_IDS } from '../src/v04/engine/types';
import { DivisionSwitcher, HeatMeter, ParcelCounter } from '../src/v04/ui/Divisions';
import { BoardTileIcon, DivisionTileIcon } from '../src/v04/ui/art05';
import { FloorPlan } from '../src/v04/ui/FloorPlan';
import type { Act } from '../src/v04/ui/act';

const act: Act = () => {};
const EMOJI = /\p{Extended_Pictographic}/u;
const clean = (html: string) => { expect(EMOJI.test(html)).toBe(false); return html; };
const raidIn = (id: 'postal' | 'kitchen'): CompanyState => {
  const c = switchDivision({ ...newCompany('ui-div'), buyouts: 1 }, id, 0);
  return startRaid(station(c, 1, { kind: 'boss', gate: 'final' }, [c.monsters[0]!.uid]), 1);
};

describe('DivisionSwitcher', () => {
  it('shows three tabs; the two branches are locked with the reason before the first buyout', () => {
    const html = clean(renderToStaticMarkup(<DivisionSwitcher company={newCompany('ui-div')} act={act} />));
    expect(html).toContain('role="tablist"');
    expect((html.match(/role="tab"/g) ?? []).length).toBe(3);
    for (const name of ['Headquarters', 'Purgatory Postal Service', 'Hell’s Kitchen']) expect(html).toContain(name);
    expect((html.match(/data-locked="true"/g) ?? []).length).toBe(2);
    expect(html).toContain('Opens after Dungeon 10.'); // v0.10 R-011 (Decision 12): was "after your first Investor Buyout"

    expect(html).toMatch(/data-division="hq"[^>]*aria-selected="true"/);
  });
  it('after a buyout the branches open; the active tab follows the division; a raid locks switching', () => {
    const c = switchDivision({ ...newCompany('ui-div'), buyouts: 1 }, 'kitchen', 0);
    const html = clean(renderToStaticMarkup(<DivisionSwitcher company={c} act={act} />));
    expect(html).not.toContain('data-locked="true"');
    expect(html).toMatch(/data-division="kitchen"[^>]*aria-selected="true"/);
    expect(html).toContain('1 dungeon open');
    const busy = clean(renderToStaticMarkup(<DivisionSwitcher company={raidIn('postal')} act={act} />));
    expect(busy).toContain('Finish the raid in progress first.');
    expect((busy.match(/disabled=""/g) ?? []).length).toBe(2);
  });
});

describe('ParcelCounter and HeatMeter', () => {
  it('the parcel counter shows carried and stolen parcels and the gems pending, only on postal raids', () => {
    const c = raidIn('postal');
    const html = clean(renderToStaticMarkup(<ParcelCounter raid={{ ...c.raid!, parcels: 2, parcelsStolen: 1 }} />));
    expect(html).toContain('2 carried · 1 stolen');
    expect(html).toContain('+1 gem');
    expect((html.match(/class="v7b-parcel"/g) ?? []).length).toBe(3);
    expect(renderToStaticMarkup(<ParcelCounter raid={raidIn('kitchen').raid} />)).toBe('');
    expect(renderToStaticMarkup(<ParcelCounter raid={null} />)).toBe('');
  });
  it('the heat meter fills toward 100 and calls Overtime at full heat, only on kitchen raids', () => {
    const r = raidIn('kitchen').raid!;
    const warm = clean(renderToStaticMarkup(<HeatMeter raid={{ ...r, heat: 45 }} />));
    expect(warm).toContain('role="meter"');
    expect(warm).toContain('aria-valuenow="45"');
    expect(warm).toContain('width:45%');
    expect(warm).toContain('data-overtime="false"');
    const full = clean(renderToStaticMarkup(<HeatMeter raid={{ ...r, heat: HEAT.max }} />));
    expect(full).toContain('data-overtime="true"');
    expect(full).toContain('Overtime');
    expect(renderToStaticMarkup(<HeatMeter raid={raidIn('postal').raid} />)).toBe('');
  });
});

describe('Division tile icons', () => {
  it('BoardTileIcon draws the division atlas cell; the CSS icon (label, no emoji) stays the fallback', () => {
    for (const id of DIVISION_TILE_IDS) {
      const kit = id === 'sorting' || id === 'dead_letter' ? 'postal' : 'kitchen';
      expect(renderToStaticMarkup(<BoardTileIcon id={id} />)).toContain(`tiles/${kit}-${id}`); // art wire: biome-library tiles
      const html = clean(renderToStaticMarkup(<DivisionTileIcon id={id} />));
      expect(html).toContain(`data-tile="${id}"`);
      expect(html).toContain('v7b-tile-icon');
      expect(html).toContain(`aria-label="${id.replace(/_/g, ' ')}"`);
    }
  });
  it('the floor plan renders a division board with its tiles', () => {
    const c = raidIn('postal');
    const html = renderToStaticMarkup(<FloorPlan company={c} d={c.dungeons[0]!} />);
    expect(html).toContain('v5-tile-dead_letter');
    expect(html).toContain('v5-tile-sorting');
    expect(html).toContain('Dead Letter Office');
  });
});
