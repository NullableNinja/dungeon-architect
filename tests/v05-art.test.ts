import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import manifest from '../art-source/v05/character-library/manifest.json';
import monsterManifest from '../art-source/v05/monster-library/manifest.json';
import { APPEARANCES, appearanceClass, pickAppearance } from '../src/v04/engine/appearances';
import { MONSTER_LOOKS, STAFF, actionHint, monsterLookType, pickMonsterLook, staffFor } from '../src/v04/engine/monsterLooks';
import { BOSS_GATES, CLASS_IDS, MONSTER_IDS, SKILL_IDS, STATUS_IDS, THEME_IDS, TILE_IDS, TRAP_IDS } from '../src/v04/engine/types';
import {
  BoardTileIcon, CharacterSprite, EffectSprite, MonsterSprite, StaffSprite, StatusIcon, TrapIcon, monsterStripUrl, boardBackgroundUrl, boardIconUrl, bossBackgroundUrl,
  characterStripUrl, companyMapUrl, effectUrl, heroVariantUrl, preloadLooks, statusIconUrl, trapIconUrl, type BoardIconId,
} from '../src/v04/ui/art05';

const chars = manifest.characters;

describe('v0.5 character library pipeline', () => {
  it('has a processed strip for every manifest appearance', () => {
    expect(chars).toHaveLength(216);
    const missing = chars.filter(c => !characterStripUrl(c.id)).map(c => c.id);
    expect(missing).toEqual([]);
  });

  it('APPEARANCES covers all 8 classes with the manifest class counts, in manifest order', () => {
    expect(Object.keys(APPEARANCES).sort()).toEqual([...CLASS_IDS].sort());
    for (const cls of CLASS_IDS) {
      expect(APPEARANCES[cls]).toHaveLength((manifest.classCounts as Record<string, number>)[cls]!);
      expect(APPEARANCES[cls]).toEqual(chars.filter(c => c.classId === cls).map(c => c.id));
      for (const id of APPEARANCES[cls]) expect(appearanceClass(id)).toBe(cls);
    }
    expect(CLASS_IDS.reduce((n, cls) => n + APPEARANCES[cls].length, 0)).toBe(216);
    expect(new Set(CLASS_IDS.flatMap(cls => APPEARANCES[cls])).size).toBe(216);
    expect(appearanceClass('not_a_look')).toBeNull();
  });

  it('pickAppearance is deterministic, class-correct and well spread', () => {
    for (const cls of CLASS_IDS) {
      const seen = new Set<string>();
      for (let i = 0; i < 200; i += 1) {
        const key = `hero-${cls}-${i}`;
        const look = pickAppearance(cls, key);
        expect(look).toBe(pickAppearance(cls, key));
        expect(appearanceClass(look)).toBe(cls);
        seen.add(look);
      }
      expect(seen.size).toBeGreaterThanOrEqual(15);
    }
    // Reachability: with enough keys every one of the 216 appearances is generated.
    const all = new Set<string>();
    for (const cls of CLASS_IDS) for (let i = 0; i < 2000; i += 1) all.add(pickAppearance(cls, `reach-${i}`));
    expect(all.size).toBe(216);
  });
});

describe('v0.5 art URLs', () => {
  it('resolves every tile, trap, status, skill, theme and boss gate', () => {
    const extras: BoardIconId[] = ['mini', 'mid', 'final', 'die', 'alarm', 'sack'];
    for (const id of [...TILE_IDS, ...extras]) expect(boardIconUrl(id), id).toBeTruthy();
    for (const id of TRAP_IDS) expect(trapIconUrl(id), id).toBeTruthy();
    for (const id of STATUS_IDS) expect(statusIconUrl(id), id).toBeTruthy();
    for (const id of SKILL_IDS) expect(effectUrl(id), id).toBeTruthy();
    for (const id of THEME_IDS) expect(boardBackgroundUrl(id), id).toBeTruthy();
    for (const id of BOSS_GATES) expect(bossBackgroundUrl(id), id).toBeTruthy();
    expect(companyMapUrl()).toBeTruthy();
    for (const cls of CLASS_IDS) expect(heroVariantUrl(`${cls}_2`), cls).toBeTruthy();
  });

  it('icon components render images', () => {
    const html = renderToStaticMarkup(createElement('div', null,
      createElement(BoardTileIcon, { id: 'die' }), createElement(TrapIcon, { trap: 'net' }),
      createElement(StatusIcon, { status: 'bleed' }), createElement(EffectSprite, { skill: 'meteor' })));
    expect(html.match(/<img/g)).toHaveLength(4);
    expect(html).not.toContain('v5-icon-fallback');
  });

  it('icon components fall back to a labelled span for unknown ids without throwing', () => {
    const html = renderToStaticMarkup(createElement('div', null,
      createElement(BoardTileIcon, { id: 'nope' as BoardIconId }), createElement(TrapIcon, { trap: 'nope' as never }),
      createElement(StatusIcon, { status: 'nope' as never }), createElement(EffectSprite, { skill: 'nope' as never })));
    expect(html.match(/v5-icon-fallback/g)).toHaveLength(4);
    expect(html).toContain('aria-label="nope"');
  });
});

describe('CharacterSprite', () => {
  const look = APPEARANCES.mage[0]!;
  it('renders idle and action halves of the same strip', () => {
    const idle = renderToStaticMarkup(createElement(CharacterSprite, { look, classId: 'mage', pose: 'idle' }));
    const action = renderToStaticMarkup(createElement(CharacterSprite, { look, classId: 'mage', pose: 'action' }));
    expect(idle).toContain('data-pose="idle"');
    expect(action).toContain('data-pose="action"');
    expect(idle).toContain('background-size:200% 100%');
    expect(idle).toContain('background-position:0% 0%');
    expect(action).toContain('background-position:100% 0%');
    expect(idle).toContain(characterStripUrl(look)!);
    expect(action).toContain(characterStripUrl(look)!);
  });

  it('falls back to the class sprite for an unknown or missing look', () => {
    for (const bad of ['no_such_look', undefined, null]) {
      const html = renderToStaticMarkup(createElement(CharacterSprite, { look: bad, classId: 'knight', pose: 'action' }));
      expect(html).toContain('v5-char-fallback');
      expect(html).toContain('data-pose="action"');
      expect(html).toContain('v4-sprite');
    }
    const variant = renderToStaticMarkup(createElement(CharacterSprite, { look: 'bard_2', classId: 'bard' }));
    expect(variant).toContain(heroVariantUrl('bard_2')!);
  });

  it('preloadLooks warms each strip once', () => {
    const g = globalThis as { Image?: unknown };
    const had = 'Image' in g, prev = g.Image;
    const requested: string[] = [];
    g.Image = class { decoding = ''; set src(url: string) { requested.push(url); } };
    try {
      const looks = APPEARANCES.rogue.slice(0, 3);
      expect(preloadLooks([...looks, 'no_such_look'])).toBe(3);
      expect(preloadLooks(looks)).toBe(0);
      expect(requested).toEqual(looks.map(l => characterStripUrl(l)));
    } finally {
      if (had) g.Image = prev; else delete g.Image;
    }
  });
});

describe('v0.5 monster & office-staff library', () => {
  const entries = monsterManifest.characters;
  const combat = entries.filter(e => e.kind === 'combat_monster');
  const staff = entries.filter(e => e.kind === 'office_staff');

  it('has a strip for every combat look and every staff look', () => {
    expect(entries).toHaveLength(216);
    expect(combat).toHaveLength(192);
    expect(entries.filter(e => !monsterStripUrl(e.id)).map(e => e.id)).toEqual([]);
  });

  it('MONSTER_LOOKS matches the manifest monsterCounts and types', () => {
    expect(Object.keys(MONSTER_LOOKS).sort()).toEqual([...MONSTER_IDS].sort());
    for (const type of MONSTER_IDS) {
      expect(MONSTER_LOOKS[type]).toHaveLength((monsterManifest.monsterCounts as Record<string, number>)[type]!);
      expect(MONSTER_LOOKS[type]).toEqual(combat.filter(e => e.monsterId === type).map(e => e.id));
      for (const id of MONSTER_LOOKS[type]) {
        expect(monsterLookType(id)).toBe(type);
        expect(actionHint(id)).toBeTruthy();
      }
    }
    expect(monsterLookType(staff[0]!.id)).toBeNull();
    expect(monsterLookType('nope')).toBeNull();
  });

  it('STAFF has 24 looks with roles, none of them combat types', () => {
    expect(STAFF).toHaveLength(24);
    expect(STAFF.map(s => s.id)).toEqual(staff.map(e => e.id));
    for (const s of STAFF) expect(s.role.length).toBeGreaterThan(2);
  });

  it('pickMonsterLook is deterministic, type-correct and spread', () => {
    for (const type of MONSTER_IDS) {
      const seen = new Set<string>();
      for (let i = 0; i < 200; i += 1) {
        const look = pickMonsterLook(type, `mon-${i}`);
        expect(look).toBe(pickMonsterLook(type, `mon-${i}`));
        expect(monsterLookType(look)).toBe(type);
        seen.add(look);
      }
      expect(seen.size).toBeGreaterThanOrEqual(15);
    }
  });

  it('staffFor matches role keywords deterministically and falls back to anyone', () => {
    const chef = staffFor(['chef'], 'tavern');
    expect(chef.role.toLowerCase()).toContain('chef');
    expect(staffFor(['chef'], 'tavern')).toEqual(chef);
    expect(staffFor(['medic', 'mushroom'], 'clinic').role).toBe('Medic');
    const cooks = new Set(Array.from({ length: 60 }, (_, i) => staffFor(['Cafeteria'], `k${i}`).role));
    expect([...cooks].sort()).toEqual(['Cafeteria chef', 'Cafeteria cook']);
    const anyone = staffFor(['astronaut'], 'x');
    expect(STAFF.map(s => s.id)).toContain(anyone.id);
  });

  it('MonsterSprite renders idle and action halves and falls back to the v0.4 sprite', () => {
    const look = MONSTER_LOOKS.slime_intern[3]!;
    const idle = renderToStaticMarkup(createElement(MonsterSprite, { look, type: 'slime_intern' }));
    const action = renderToStaticMarkup(createElement(MonsterSprite, { look, type: 'slime_intern', pose: 'action' }));
    expect(idle).toContain('data-pose="idle"');
    expect(idle).toContain('background-position:0% 0%');
    expect(action).toContain('background-position:100% 0%');
    expect(action).toContain(monsterStripUrl(look)!);
    for (const bad of ['no_such_look', undefined, null]) {
      const html = renderToStaticMarkup(createElement(MonsterSprite, { look: bad, type: 'ogre_bouncer', pose: 'action' }));
      expect(html).toContain('v5-mon-fallback');
      expect(html).toContain('v4-sprite');
    }
  });

  it('StaffSprite renders a strip, or a labelled emoji for an unknown look', () => {
    const html = renderToStaticMarkup(createElement(StaffSprite, { look: STAFF[0]!.id, pose: 'action' }));
    expect(html).toContain('background-position:100% 0%');
    const fallback = renderToStaticMarkup(createElement(StaffSprite, { look: 'nobody' }));
    expect(fallback).toContain('v5-staff-fallback');
    expect(fallback).toContain('aria-label="Office staff"');
  });
});
