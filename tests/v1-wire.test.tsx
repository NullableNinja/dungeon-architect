// v1.0 C8 and C12 wiring (20261225-claude-v1-wire-001): the doc 48 art still waiting for its screen, the doc 60 class
// glyphs, and item 13's class lines and room-name pools (doc 55) read by the runtime.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { stampArtUrl } from '../src/v04/ui/art';
import { ClassGlyph, PermitEmblem, RemodelEmblem, classGlyphUrl, themeArtCss, v1ArtUrl } from '../src/v04/ui/art05';
import { SeatingChart } from '../src/v04/ui/Directors';
import { Stamp } from '../src/v04/ui/paper';
import { CLASS_IDS, THEME_IDS } from '../src/v04/engine/types';
import { CONTENT } from '../src/v04/engine/content';
import { ROOM_NAMES, ROOM_NAMES_DRAFT, mergeRoomNames } from '../src/v04/engine/content07';
import { GENERIC_LINES, LINES, partyQuotes } from '../src/v04/engine/linePools';
import type { PartyInfo } from '../src/v04/engine/heroes';

describe('doc 48 art on its screens', () => {
  it('the seven v1 stamps resolve to their own art; other words keep the ui-kit or the text stamp', () => {
    for (const w of ['Offer', 'PASSED', 'CASE CLOSED', 'Seated', 'Vacant', 'Unseated', 'nemesis_defeated']) expect(stampArtUrl(w), w).toBe(v1ArtUrl(`stamp_${w.toLowerCase().replace(/ /g, '_')}`));
    expect(stampArtUrl('Approved')).toBeTruthy();
    expect(stampArtUrl('Seated')).not.toBe(stampArtUrl('Approved'));
    const html = renderToStaticMarkup(<Stamp text="Vacant" tone="pending" />);
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Vacant"');
    expect(html).toContain('alt=""');
  });
  it('the letterhead, seating chart, mugshot wall and clips are published as CSS variables', () => {
    const css = themeArtCss();
    for (const v of ['--art-v1-letterhead-promotion', '--art-v1-seating-chart', '--art-v1-mugshot-wall', '--art-v1-clip-silver', '--art-v1-clip-brass']) expect(css, v).toContain(`${v}: url(`);
  });
  it('the seating chart lays out a chair per Lord seat, rows of at most seven, a seal on each joined one', () => {
    const joined = THEME_IDS.map((_, i) => i % 3 === 0);
    const html = renderToStaticMarkup(<SeatingChart joined={joined} />);
    const rows = html.match(/<span style="display:flex/g) ?? [];
    expect(rows).toHaveLength(2);
    expect((html.match(/<i /g) ?? []).length).toBe(THEME_IDS.length + 2 * rows.length); // chairs plus two pinned ends a row
    expect((html.match(/data-on="true"/g) ?? []).length).toBe(joined.filter(Boolean).length);
    expect(html).toContain('aria-hidden="true"');
  });
  it('the emblems are decorative images', () => {
    for (const html of [renderToStaticMarkup(<PermitEmblem />), renderToStaticMarkup(<RemodelEmblem />)]) {
      expect(html).toContain('alt=""');
      expect(html).toContain('aria-hidden="true"');
    }
  });
});

describe('doc 60 class glyphs', () => {
  it('every class has its glyph, shown beside the class name (decorative)', () => {
    for (const id of CLASS_IDS) expect(classGlyphUrl(id), id).toBeTruthy();
    const html = renderToStaticMarkup(<ClassGlyph classId="knight" />);
    expect(html).toContain('data-class-glyph="knight"');
    expect(html).toContain('alt=""');
  });
});

describe('doc 55 copy in the runtime', () => {
  const info = (over: Partial<PartyInfo> = {}): PartyInfo => ({ name: 'P', goal: 'Some heroes want gold.', intro: 'Some heroes want gold.', midLine: GENERIC_LINES.midTaunt,
    heroesWin: GENERIC_LINES.lossQuote, heroesLose: GENERIC_LINES.winQuote, story: null, champion: false, ...over });
  const at = (raids: number, raidsWon = 0, raidsLost = 0) => ({ seed: 'wire', counters: { raids, raidsWon, raidsLost } }) as Parameters<typeof partyQuotes>[0];
  it('the lead hero\'s class lines join the pools, and a generated party opens in its class voice', () => {
    const knight = CONTENT.adventurers.classes.find(c => c.id === 'knight')!.dialogue!;
    expect(knight.intro.length).toBeGreaterThanOrEqual(12);
    const mids = Array.from({ length: 2 * knight.midLine.length }, (_, k) => partyQuotes(at(k), info(), 'knight').midLine);
    expect(new Set(mids).size).toBe(mids.length); // two rotations, alternating: no repeat until the class rotation goes round
    expect(mids.filter((_, k) => k % 2 === 0)).toEqual(Array.from({ length: knight.midLine.length }, (_, j) => partyQuotes(at(2 * j), info()).midLine)); // even occasions: the generic rotation, unchanged
    expect(mids.some(m => knight.midLine.includes(m))).toBe(true);
    expect(mids.some(m => LINES.midTaunt.includes(m))).toBe(true);
    expect(knight.intro).toContain(partyQuotes(at(0), info(), 'knight').intro);
    const wins = Array.from({ length: 30 }, (_, k) => partyQuotes(at(0, 0, k), info(), 'knight').heroesWin);
    expect(wins.some(w => knight.heroesWin.includes(w))).toBe(true);
    const losses = Array.from({ length: 30 }, (_, k) => partyQuotes(at(0, k, 0), info(), 'knight').heroesLose);
    expect(losses.some(w => knight.heroesLose.includes(w))).toBe(true);
  });
  it('authored lines stay: a story party, a champion\'s intro and defeat, a cast party\'s own intro', () => {
    const story = info({ story: 'first' });
    expect(partyQuotes(at(3), story, 'knight')).toEqual(story);
    const champ = partyQuotes(at(3), info({ champion: true, intro: 'I am the champion.', heroesLose: 'Noted.' }), 'mage');
    expect(champ.intro).toBe('I am the champion.');
    expect(champ.heroesLose).toBe('Noted.');
    expect(partyQuotes(at(3), info({ intro: 'We are the inspectors.' }), 'cleric').intro).toBe('We are the inspectors.');
    expect(partyQuotes(at(3), info()).intro).toBe('Some heroes want gold.'); // no lead class: unchanged
  });
  it('room names come from roomNames.json (12 a theme where delivered); a bad list keeps the draft', () => {
    expect(ROOM_NAMES.basement.length).toBe(12);
    for (const t of THEME_IDS) expect(ROOM_NAMES[t].length).toBeGreaterThanOrEqual(8);
    const bad = mergeRoomNames({ themes: { crypt: ['One', 'One', 'Two'], vault: Array.from({ length: 9 }, (_, i) => `Room ${i}`) } }, ROOM_NAMES_DRAFT);
    expect(bad.value.crypt).toBe(ROOM_NAMES_DRAFT.crypt);
    expect(bad.value.vault).toHaveLength(9);
    expect(bad.problems).toHaveLength(1);
    expect(mergeRoomNames(undefined, ROOM_NAMES_DRAFT).value).toEqual(ROOM_NAMES_DRAFT);
  });
});
