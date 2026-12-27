// A1 (2026-12-27): the Bestiary picture (.b-strip) and the gear wearer badge (.k-strip) draw raw strips themselves; a
// true-scale look gets the same fit-to-box zoom as art05's StripBox (fitStripStyle), and every other look is unchanged.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import fitCrop from '../src/v04/engine/fitCrop.json';
import { Pic, artOf } from '../src/v04/ui/bestiary/Bestiary';
import { GearTile } from '../src/v04/ui/GearScreen';
import { fitStripStyle } from '../src/v04/ui/art05';
import type { ItemInstance, MonsterInstance } from '../src/v04/engine/types';

const CS = 'slime_intern_a_01'; // a true-scale redraw (CS1)
const OLD = 'office_staff_a_02'; // drawn whole: since CS24 every combat look is a true-scale redraw; the office staff are not
const zoom = String(fitStripStyle('monsters', CS, 'idle')!.backgroundSize);

describe('fit-to-box crop in the Bestiary and on the gear wearer badge', () => {
  it('the reference looks are what the tests assume', () => { expect(CS in fitCrop.monsters).toBe(true); expect(OLD in fitCrop.monsters).toBe(false); });
  it('a Bestiary strip of a true-scale look is zoomed; an old look keeps the plain strip', () => {
    const cs = renderToStaticMarkup(createElement(Pic, { src: artOf(`v05/monsters/${CS}.webp`) }));
    expect(cs).toContain('b-strip'); expect(cs).toContain(`background-size:${zoom}`);
    const old = renderToStaticMarkup(createElement(Pic, { src: artOf(`v05/monsters/${OLD}.webp`) }));
    expect(old).toContain('b-strip'); expect(old).not.toContain('background-size');
  });
  it('the gear wearer badge zooms a true-scale wearer, and leaves an old one alone', () => {
    const item: ItemInstance = { uid: 'i1', defId: 'x', rarity: 'common', level: 1 };
    const wearer = (look: string): MonsterInstance => ({ uid: 'm1', type: 'slime_intern', level: 1, xp: 0, gear: {}, look, name: 'Gloop' });
    const cs = renderToStaticMarkup(createElement(GearTile, { item, wearer: wearer(CS), selected: false, onPick: () => {} }));
    expect(cs).toContain('k-strip'); expect(cs).toContain(`background-size:${zoom}`);
    const old = renderToStaticMarkup(createElement(GearTile, { item, wearer: wearer(OLD), selected: false, onPick: () => {} }));
    expect(old).toContain('k-strip'); expect(old).not.toMatch(/k-strip"[^>]*background-size/);
  });
});
