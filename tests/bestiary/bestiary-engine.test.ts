// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodeSave } from '../../src/v04/engine/save';
import { newCompany, type CompanyState } from '../../src/v04/engine/company';
import {
  backfillBestiary, bestiaryLayers, bestiaryPages, claimAllBestiary, claimBestiaryPage, claimableBestiaryPages, ENTRY_IDS,
  markBestiaryViewed, newBestiary, repairBestiary, syncBestiary, withBestiary, bestiaryCosmetics, type EntryId,
} from '../../src/v04/engine/bestiary/bestiary';
import { BESTIARY_PAGES } from '../../src/v04/engine/bestiary/pages';
import { CLASS_IDS } from '../../src/v04/engine/types';
import { pageProgress as albumProgress } from '../../src/v04/engine/album';
import { FEATURES } from '../../src/v04/engine/features';

const EXPECTED = JSON.parse(readFileSync('tests/bestiary/extractor-layers.json', 'utf8')).states as Record<string, {
  ml: Record<string, number>; lords: Record<string, number>; sites: Record<string, number>; classes: Record<string, number>; pages: Record<string, [number, number]>;
}>;
const SAVES = ['fresh', '1h', '3h', '8h', '20h'] as const;
const golden = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));

describe('Bestiary backfill on the golden saves reproduces the prototype (extract.py)', () => {
  for (const name of SAVES) it(`${name}: every layer and every page but Complete Records`, () => {
    const c = withBestiary(golden(name), true);
    const L = bestiaryLayers(c), e = EXPECTED[name]!;
    const pick = (prefix: string, src: Record<string, number>) => Object.fromEntries(Object.keys(src).map(k => [k, L[`${prefix}:${k}` as EntryId]]));
    expect(pick('monster', e.ml)).toEqual(e.ml);
    expect(pick('lord', e.lords)).toEqual(e.lords);
    expect(pick('site', e.sites)).toEqual(e.sites);
    expect(pick('class', e.classes)).toEqual(e.classes);
    // The Case Files class pages are the game's own (album.ts, 24 to 28 looks each); the extractor assumed 27, so
    // those compare with the album instead. Complete Records counts claims, which golden saves have none of.
    const ours = (id: string) => id !== 'complete' && !/^visitors-(?!special|repeat)/.test(id);
    const pages = Object.fromEntries(bestiaryPages(c).filter(p => ours(p.id)).map(p => [p.id, [p.have, p.need]]));
    const want = Object.fromEntries(Object.entries(e.pages).filter(([id]) => ours(id)));
    expect(pages).toEqual(want);
    for (const cls of CLASS_IDS) {
      const a = albumProgress(c, cls), p = bestiaryPages(c).find(x => x.id === `visitors-${cls}`)!;
      expect([p.have, p.need]).toEqual([a.owned, a.total]);
    }
    expect(c.bestiary!.fresh).toEqual([]);
  });
  it('20h: the five pages the doc lists are ready, 85 new gems', () => {
    const c = withBestiary(golden('20h'), true);
    const ready = claimableBestiaryPages(c);
    expect(ready).toEqual(['day-one', 'grade-uncommon', 'grade-rare', 'visitors-special', 'board-old', 'sites-old']);
    const gems = bestiaryPages(c).filter(p => ready.includes(p.id)).reduce((t, p) => t + p.gems, 0);
    expect(gems).toBe(85);
  });
});

describe('the switch and golden saves', () => {
  it('is off, and with it off an absent slice stays absent', () => {
    expect(FEATURES.bestiary).toBe(false);
    for (const name of SAVES) expect(withBestiary(golden(name)).bestiary).toBeUndefined();
  });
  it('a present slice is repaired even with the switch off', () => {
    const c = withBestiary(golden('8h'), true);
    expect(withBestiary(c, false).bestiary).toEqual(c.bestiary);
  });
});

describe('claims', () => {
  it('claims a page once, pays its gems, owns its cosmetic', () => {
    const c = withBestiary(golden('1h'), true);
    const after = claimBestiaryPage(c, 'day-one');
    expect(after.gems).toBe(c.gems + 10);
    expect(bestiaryCosmetics(after)).toEqual([{ page: 'day-one', cosmetic: { kind: 'title', name: 'New Starter' } }]);
    expect(() => claimBestiaryPage(after, 'day-one')).toThrow(/already/);
    expect(() => claimBestiaryPage(c, 'crew-ground')).toThrow(/Finish this page first \(0 of 8\)/);
  });
  it('Case Files pages claim through the album, unchanged (Special Cases: its chest, no gems)', () => {
    const c = withBestiary(golden('20h'), true);
    const after = claimBestiaryPage(c, 'visitors-special');
    expect(after.albumClaimed).toContain('special');
    expect(after.bestiary!.claimed).not.toContain('visitors-special');
    expect(bestiaryPages(after).find(p => p.id === 'visitors-special')!.claimed).toBe(true);
  });
  it('Claim all takes every ready page and then counts them toward Complete Records', () => {
    const c = withBestiary(golden('20h'), true);
    const after = claimAllBestiary(c);
    expect(claimableBestiaryPages(after)).toEqual([]);
    expect(after.gems).toBeGreaterThanOrEqual(c.gems + 85);
    expect(bestiaryPages(after).find(p => p.id === 'complete')!.have).toBe(6);
  });
  it('the new pages total 400 gems', () => {
    expect(BESTIARY_PAGES.filter(p => !p.album).reduce((t, p) => t + p.gems, 0)).toBe(400);
  });
});

describe('layers never drop', () => {
  it('a type merged away or a Buyout keeps its layers', () => {
    const c = withBestiary(golden('20h'), true);
    const before = bestiaryLayers(c);
    const wiped = syncBestiary({ ...c, monsters: [], dungeons: c.dungeons.slice(0, 1), directors: [] });
    expect(bestiaryLayers(wiped)).toEqual(before);
  });
  it('sync marks risen entries fresh; viewing clears them; no change returns the same object', () => {
    const c0 = withBestiary(newCompany('t'), true);
    expect(syncBestiary(c0)).toBe(c0);
    const c1 = syncBestiary({ ...c0, rank: 2 });
    expect(c1.bestiary!.fresh).toContain('monster:mimic_accountant');
    expect(markBestiaryViewed(c1).bestiary!.fresh).toEqual([]);
  });
  it('fresh company: Day One at 3 of 6, nothing claimable', () => {
    const c = withBestiary(newCompany('t'), true);
    expect(bestiaryPages(c)[0]).toMatchObject({ id: 'day-one', have: 3, need: 6 });
    expect(claimableBestiaryPages(c)).toEqual([]);
  });
});

describe('repairBestiary', () => {
  it('absent or garbage stays absent', () => {
    for (const raw of [undefined, null, 3, 'x', []]) expect(repairBestiary(raw)).toBeUndefined();
  });
  it('round-trips a valid state', () => {
    const s = backfillBestiary(golden('20h'));
    expect(repairBestiary(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('drops unknown ids, clamps layers, wholes counters, keeps pages once', () => {
    const s = repairBestiary({
      best: { 'monster:goblin_grunt': 9, 'monster:nope': 2, nemesis: -1, 'lord:crypt': 2.7 },
      types: { goblin_grunt: { hired: -4, posted: 3.9, gold: 'x', bestGrade: 'absurd' }, nope: { hired: 1 } },
      lords: { crypt: { seatedWins: 1e999 } }, champions: { champion_bard: { beaten: 2, clean: 1 } },
      nemesisBy: ['trap:spikes', 'trap:spikes', 'bad key', 7], claimed: ['day-one', 'day-one', 'visitors-knight', 'nope'], fresh: ['nemesis', 'x'],
    })!;
    expect(s.best).toEqual({ 'monster:goblin_grunt': 4, 'lord:crypt': 2 });
    expect(s.types).toEqual({ goblin_grunt: { hired: 0, merged: 0, kos: 0, posted: 3, downs: 0, gold: 0, bestLevel: 0, bestGrade: 'common' } });
    expect(s.lords).toEqual({ crypt: { seatedWins: 0 } });
    expect(s.champions).toEqual({ champion_bard: { beaten: 2, clean: false } });
    expect(s.nemesisBy).toEqual(['trap:spikes']);
    expect(s.claimed).toEqual(['day-one']);
    expect(s.fresh).toEqual(['nemesis']);
    expect(newBestiary().v).toBe(1);
    expect(ENTRY_IDS.length).toBe(32 + 8 + 3 + 1 + 13 + 13);
  });
});

describe('next steps (C8) and field notes', () => {
  it('every locked layer names what opens it', async () => {
    const { nextStep, fieldNotesOpen } = await import('../../src/v04/engine/bestiary/next');
    const c = withBestiary(golden('20h'), true);
    const L = bestiaryLayers(c);
    for (const id of ENTRY_IDS) {
      const s = nextStep(c, id, L[id]);
      expect(s.text.length, id).toBeGreaterThan(5);
      expect(s.where === null, id).toBe(L[id] >= 4);
    }
    expect(nextStep(c, 'monster:mimic_accountant').text).toBe('Hire one at the Monster Mixer for the basics');
    expect(nextStep(c, 'monster:hydra_board_member').where).toBe('contracts');
    expect(fieldNotesOpen(c, 'kobold_trap_technician')).toEqual([true, false, true, false, true]);
  });
});
