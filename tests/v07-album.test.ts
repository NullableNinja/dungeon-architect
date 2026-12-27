import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie, startRaid, type RaidState } from '../src/v04/engine/raid';
import { APPEARANCES } from '../src/v04/engine/appearances';
import { CONTENT05 } from '../src/v04/engine/content05';
import { CONTENT } from '../src/v04/engine/content';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import {
  PAGE_IDS, SHRED_COPIES, SPECIAL_PAGE, albumPage, albumPages, cardPage, championCardId, claimPageReward, claimablePages, duplicates, fileCard,
  fileDowned, pageProgress, shredDuplicates, shredValue, specialCaseFor, specialCards, storyCardId,
} from '../src/v04/engine/album';
import { CLASS_IDS } from '../src/v04/engine/types';

function playOut(c: CompanyState, guard = 600): CompanyState {
  for (let i = 0; i < guard && c.raid; i++) {
    const r = c.raid;
    if (r.stage === 'roll') c = rollDie(c);
    else if (r.stage === 'battle') c = resolveRaidBattle(c);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!);
    else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0);
    else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
  }
  return c;
}
const strong = (c: CompanyState): CompanyState => ({ ...c, monsters: c.monsters.map(m => ({ ...m, level: 60 })), rank: 3, attributes: { might: 30, grit: 30, hustle: 30, luck: 30, sorcery: 30 } });
/** Every card of a page filed once. */
const fillPage = (c: CompanyState, id: (typeof PAGE_IDS)[number]) => albumPage(id).cards.reduce((x, card) => fileCard(x, card), c);

describe('Case Files pages', () => {
  it('has one page per class (the 216 looks) plus Special Cases', () => {
    const pages = albumPages();
    expect(pages.map(p => p.id)).toEqual([...CLASS_IDS, 'special']);
    expect(pages.filter(p => p.id !== SPECIAL_PAGE).reduce((t, p) => t + p.cards.length, 0)).toBe(216);
    for (const cls of CLASS_IDS) {
      expect(albumPage(cls).cards).toEqual(APPEARANCES[cls]);
      expect(albumPage(cls).cards.length).toBeGreaterThanOrEqual(24);
      for (const card of albumPage(cls).cards) expect(cardPage(card)).toBe(cls);
    }
  });
  it('lists one Special Case per story party and per champion, each with a stable look', () => {
    const special = specialCards();
    expect(special.length).toBe(CONTENT05.parties.story.length + CONTENT.adventurers.champions.length);
    expect(new Set(special.map(s => s.id)).size).toBe(special.length);
    expect(special.map(s => s.id)).toContain(storyCardId(CONTENT05.parties.story[0]!));
    expect(special.map(s => s.id)).toContain(championCardId('champion_paladin'));
    expect(specialCards()).toEqual(special);
    for (const s of special) expect(cardPage(s.id)).toBe(SPECIAL_PAGE);
    expect(cardPage('nobody_a_01')).toBeNull();
  });
});

describe('filing cards', () => {
  it('files one card per downed hero by look and counts heroes downed by class', () => {
    let c = newCompany('album');
    c = fileDowned(c, [{ look: 'knight_a_01', classId: 'knight' }, { look: 'knight_a_01', classId: 'knight' }, { look: 'mage_a_02', classId: 'mage' }]);
    expect(c.album).toEqual({ knight_a_01: 2, mage_a_02: 1 });
    expect(c.stats.heroesDowned).toBe(3);
    expect(c.stats.heroesDownedByClass).toEqual({ knight: 2, mage: 1 });
    expect(fileDowned(c, [])).toBe(c);
  });
  it('files every hero a raid downs, so the album and the counter agree with the raid', () => {
    let c = startRaid(strong(newCompany('album-raid')), 1);
    const heroes = c.raid!.heroes;
    c = playOut(c);
    expect(c.raid).toBeNull();
    expect(c.lastOutcome!.won).toBe(true);
    const filed = Object.entries(c.album).filter(([id]) => cardPage(id) !== SPECIAL_PAGE).reduce((t, [, n]) => t + n, 0);
    expect(filed).toBe(c.stats.heroesDowned);
    expect(c.stats.heroesDowned).toBeGreaterThanOrEqual(heroes.length);
    for (const h of heroes) expect(c.album[h.look] ?? 0).toBeGreaterThanOrEqual(1);
    expect(c.stats.raidsWon).toBe(1);
  });
  it('files the Special Case of a defeated story party, and nothing for replays or plain parties', () => {
    let c = startRaid(strong(newCompany('album-story')), 1);
    expect(c.raid!.info.story).toBe('first');
    const card = storyCardId(CONTENT05.parties.story.find(s => s.dungeon === 1 && s.slot === 'first')!);
    expect(specialCaseFor(c.raid!)).toBe(card);
    c = playOut(c);
    expect(c.album[card]).toBe(1);
    const r = (over: Partial<RaidState>) => ({ dungeon: 4, raidNo: 2, replay: false, info: { story: null, champion: false }, ...over }) as RaidState;
    expect(specialCaseFor(r({}))).toBeNull();
    expect(specialCaseFor(r({ replay: true, dungeon: 1, raidNo: 1 }))).toBeNull();
    // Dungeon 4 has no authored story: its champion raid is a champion card (dungeon n uses champion (n − 1) mod 3).
    expect(specialCaseFor(r({ raidNo: 10, info: { story: null, champion: true } as RaidState['info'] }))).toBe(championCardId(CONTENT.adventurers.champions[0]!.id));
  });
});

describe('page rewards and shredding', () => {
  it('tracks page progress and pays 30 gems plus a free Rare Chest once', () => {
    let c = newCompany('pages');
    expect(pageProgress(c, 'knight')).toEqual({ owned: 0, total: APPEARANCES.knight.length, complete: false, claimed: false });
    expect(() => claimPageReward(c, 'knight')).toThrow(/every card/);
    c = fillPage(c, 'knight');
    expect(pageProgress(c, 'knight').complete).toBe(true);
    expect(claimablePages(c)).toEqual(['knight']);
    const items = c.inventory.length;
    const paid = claimPageReward(c, 'knight');
    expect(paid.gems).toBe(c.gems + 30);
    expect(paid.inventory.length).toBe(items + 3);
    expect(paid.chestsOpened).toBe(c.chestsOpened + 1);
    expect(paid.stats.chestsOpened).toBe(0);
    expect(pageProgress(paid, 'knight').claimed).toBe(true);
    expect(claimablePages(paid)).toEqual([]);
    expect(() => claimPageReward(paid, 'knight')).toThrow(/already/);
    expect(() => claimPageReward(c, 'goblin' as never)).toThrow(/Unknown/);
  });
  it('pays a free Legendary Chest for Special Cases complete', () => {
    const c = fillPage(newCompany('special'), SPECIAL_PAGE);
    const paid = claimPageReward(c, SPECIAL_PAGE);
    expect(paid.gems).toBe(c.gems);
    expect(paid.inventory.length).toBe(c.inventory.length + 4);
  });
  it('shreds every 5 duplicate copies into 1 gem and keeps one copy of each card', () => {
    let c = newCompany('shred');
    c = fileCard(fileCard(c, 'knight_a_01', 9), 'mage_a_01', 4);
    expect(duplicates(c)).toBe(8 + 3);
    expect(shredValue(c)).toBe(2);
    const shredded = shredDuplicates(c);
    expect(shredded.gems).toBe(c.gems + 2);
    expect(duplicates(shredded)).toBe(11 - 2 * SHRED_COPIES);
    expect(shredded.album.knight_a_01).toBeGreaterThanOrEqual(1);
    expect(shredded.album.mage_a_01).toBeGreaterThanOrEqual(1);
    expect(Object.keys(shredded.album).length).toBe(2);
    expect(() => shredDuplicates(shredded)).toThrow(/duplicate/);
  });
});

describe('save repair', () => {
  it('round-trips the album and repairs missing or malformed fields to defaults', () => {
    const c = fileCard(fileCard(newCompany('save'), 'knight_a_01', 3), storyCardId(CONTENT05.parties.story[0]!));
    expect(decodeSave(encodeSave(c))).toEqual(c);
    const text = JSON.stringify({ format: 'dungeon-architect-v04', version: 2, epoch: 2, company: { ...c, album: { knight_a_01: 2.7, bad: -1, zero: 0, str: 'x' }, albumClaimed: ['knight', 'knight', 'nope', 4] } });
    const fixed = decodeSave(text);
    expect(fixed.album).toEqual({ knight_a_01: 2 });
    expect(fixed.albumClaimed).toEqual(['knight']);
    const { album: _a, albumClaimed: _b, ...old } = c;
    const repaired = decodeSave(JSON.stringify({ format: 'dungeon-architect-v04', version: 2, epoch: 2, company: old }));
    expect(repaired.album).toEqual({});
    expect(repaired.albumClaimed).toEqual([]);
  });
});
