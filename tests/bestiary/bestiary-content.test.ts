// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BESTIARY_PAGES, CREW_PAGE } from '../../src/v04/engine/bestiary/pages';
import { monsterTier } from '../../src/v04/engine/data';
import { MONSTER_IDS, THEME_IDS, CLASS_IDS, CHAMPION_IDS, type MonsterId } from '../../src/v04/engine/types';
import { specialCards } from '../../src/v04/engine/album';

/** E4 content gate (docs/75 §7; the checks of docs/proposals/bestiary/tools/validate.py, against the shipped game). */
const B = JSON.parse(readFileSync('src/v04/engine/bestiary/content.json', 'utf8'));
const game = (f: string) => JSON.parse(readFileSync(`src/v04/content/${f}`, 'utf8'));

describe('bestiary content.json', () => {
  it('ids and order match the game', () => {
    expect(new Set(B.monsters.map((m: { id: string }) => m.id))).toEqual(new Set(MONSTER_IDS));
    expect(new Set(game('monsters.json').map((m: { id: string }) => m.id))).toEqual(new Set(B.monsters.map((m: { id: string }) => m.id)));
    const themes = game('dungeons.json').themes as { id: string; lordName: string }[];
    expect(B.lords.map((l: { id: string }) => l.id)).toEqual(themes.map(t => t.id));
    expect(B.lords.map((l: { name: string }) => l.name)).toEqual(themes.map(t => t.lordName));
    expect(B.sites.map((s: { id: string }) => s.id)).toEqual([...THEME_IDS]);
    expect(B.heroes.classes.map((c: { id: string }) => c.id).sort()).toEqual([...CLASS_IDS].sort());
    expect(B.heroes.champions.map((c: { id: string }) => c.id).sort()).toEqual([...CHAMPION_IDS].sort());
    const stories = specialCards().filter(s => s.id.startsWith('story:')).map(s => s.id).sort();
    expect(B.heroes.parties.map((p: { id: string }) => p.id).sort()).toEqual(stories);
  });
  it('each monster sits on its tier page and has full copy', () => {
    for (const m of B.monsters) {
      expect(m.tier).toBe(monsterTier(m.id as MonsterId));
      expect(m.page).toBe(CREW_PAGE[monsterTier(m.id as MonsterId)]);
      expect(m.fieldNotes).toHaveLength(5);
      expect(m.basics.length).toBeLessThanOrEqual(70);
      for (const k of ['jobTitle', 'department', 'backstory', 'funFact', 'silhouetteHint']) expect(typeof m[k] === 'string' && m[k].length > 0, `${m.id}.${k}`).toBe(true);
    }
  });
  it('the page table in code matches the content (ids, names, gems, cosmetics)', () => {
    const rows = B.pages.list.map((p: Record<string, unknown>) => ({ id: p.id, wing: p.wing, name: p.name, gems: p.existing ? 0 : p.gems, cosmetic: p.cosmetic ?? null }));
    expect(BESTIARY_PAGES.map(p => ({ id: p.id, wing: p.wing, name: p.name, gems: p.gems, cosmetic: p.cosmetic }))).toEqual(rows);
    expect(B.pages.totals.newGems).toBe(400);
  });
  it('every art path exists', () => {
    const art = (p: string | null) => p === null || existsSync(`src/v04/art/${p}`);
    for (const e of [...B.monsters, ...B.heroes.classes, ...B.heroes.champions, B.heroes.nemesis]) expect(art(e.portrait), e.portrait).toBe(true);
    for (const s of B.sites) for (const p of Object.values(s.art) as (string | null)[]) expect(art(p), p ?? '').toBe(true);
  });
  it('house voice: no exclamation marks, no emoji', () => {
    const text = JSON.stringify(['monsters', 'heroes', 'lords', 'sites', 'story'].map(k => B[k]));
    expect(text).not.toContain('!');
    expect(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(text)).toBe(false);
  });
});
