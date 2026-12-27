import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import manifest from '../art-source/v05/character-library/manifest.json';
import monsterManifest from '../art-source/v05/monster-library/manifest.json';
import { APPEARANCES, appearanceClass, pickAppearance } from '../src/v04/engine/appearances';
import { MONSTER_LOOKS, STAFF, actionHint, monsterLookType, pickMonsterLook, staffFor } from '../src/v04/engine/monsterLooks';
import fxManifest from '../art-source/fx-library/manifest.json';
import lineupManifest from '../art-source/character-library/draft-strips/manifest.json';
import type { BattleResult } from '../src/v04/engine/battle';
import { FX, FX_IDS, GENERIC_FX, fxFor } from '../src/v04/engine/fx';
import { BOSS_GATES, CLASS_IDS, COMMON_MONSTER_IDS, MONSTER_IDS, SKILL_IDS, STATUS_IDS, THEME_IDS, TILE_IDS, TRAP_IDS } from '../src/v04/engine/types';
import {
  BoardTileIcon, CharacterSprite, EffectSprite, FxSprite, MonsterSprite, fxUrl, StaffSprite, StatusIcon, TrapIcon, monsterStripUrl, boardBackgroundUrl, boardIconUrl, bossBackgroundUrl,
  characterStripUrl, companyMapUrl, effectUrl, heroVariantUrl, preloadLooks, statusIconUrl, trapIconUrl, type BoardIconId,
} from '../src/v04/ui/art05';
import { BattleView } from '../src/v04/ui/BattleView';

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

describe('768px battle lineup', () => {
  it('uses the approved looks through BattleView and keeps legacy looks in the same fight', () => {
    const units: BattleResult['units'] = [
      { id: 'm:slime', kind: 'slime_intern', look: 'slime_intern_a_01', name: 'Slime', side: 'crew', slot: 0, maxHp: 100 },
      { id: 'm:goblin', kind: 'goblin_grunt', look: 'goblin_grunt_a_01', name: 'Goblin', side: 'crew', slot: 1, maxHp: 100 },
      { id: 'm:ogre', kind: 'ogre_bouncer', look: 'ogre_bouncer_a_01', name: 'Ogre', side: 'crew', slot: 2, maxHp: 100 },
      { id: 'h:cleric', kind: 'cleric', look: 'cleric_a_01', name: 'Cleric', side: 'enemy', slot: 0, maxHp: 100 },
      { id: 'h:paladin', kind: 'paladin', look: 'paladin_a_01', name: 'Paladin', side: 'enemy', slot: 1, maxHp: 100 },
      { id: 'h:knight', kind: 'knight', look: 'knight_a_01', name: 'Knight', side: 'enemy', slot: 2, maxHp: 100 },
    ];
    const battle: BattleResult = {
      units, events: [{ i: 0, kind: 'start', text: 'Crew at the door', hp: units.map(u => u.maxHp) }],
      winner: 'crew', retreat: false, actions: 0, crewHp: {}, finalHp: {}, kills: 0, revivesUsed: 0, bonusGold: 0,
    };
    const html = renderToStaticMarkup(createElement(BattleView, { battle, speed: 1, onDone: () => {}, paused: true }));
    expect(html.match(/data-lineup=""/g)).toHaveLength(5);
    for (const entry of lineupManifest.entries) expect(html).toContain(`lineup/${entry.look}.webp`);
    expect(html).toContain(characterStripUrl('knight_a_01')!);
    expect(html).toContain('Ogre HP: 100 of 100');
  });

  it('selects the correct pose and leaves the original non-battle portraits in place', () => {
    const look = 'slime_intern_a_01';
    const pilot = renderToStaticMarkup(createElement(MonsterSprite, { type: 'slime_intern', look, pose: 'action', battle: true }));
    expect(pilot).toContain('data-pose="action"');
    expect(pilot).toContain('background-position:100% 0%');
    expect(pilot).toContain('--strip-x:100%');
    expect(pilot).toContain(`lineup/${look}.webp`);
    expect(pilot).not.toContain('data-baked');
    const old = renderToStaticMarkup(createElement(MonsterSprite, { type: 'slime_intern', look }));
    expect(old).toContain(monsterStripUrl(look)!);
    expect(old).not.toContain('data-lineup');
    const legacyHero = renderToStaticMarkup(createElement(CharacterSprite, { classId: 'paladin', look: 'paladin_a_01' }));
    expect(legacyHero).toContain(characterStripUrl('paladin_a_01')!);
    expect(legacyHero).not.toContain('data-lineup');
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

  // v0.7 roster: the 24 new types have no looks yet; they fall back to their type id (and a placeholder sprite).
  const ART_TYPES = MONSTER_IDS.filter(type => (monsterManifest.monsterCounts as Record<string, number>)[type]);
  it('MONSTER_LOOKS matches the manifest monsterCounts and types', () => {
    expect(Object.keys(MONSTER_LOOKS).sort()).toEqual([...MONSTER_IDS].sort());
    expect([...ART_TYPES].sort()).toEqual([...COMMON_MONSTER_IDS].sort());
    // v0.7 roster types: looks arrive in Paper Material batches (roster-library). Each delivered look belongs to its type
    // and is named <type>_NN; a type with none yet falls back to its bare id.
    for (const type of MONSTER_IDS.filter(t => !ART_TYPES.includes(t))) {
      for (const id of MONSTER_LOOKS[type]) { expect(id).toMatch(new RegExp(`^${type}_\\d{2}$`)); expect(monsterLookType(id)).toBe(type); }
      if (!MONSTER_LOOKS[type].length) expect(pickMonsterLook(type, 'any')).toBe(type);
      expect(monsterLookType(type)).toBe(type);
    }
    for (const type of ART_TYPES) {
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
    for (const type of ART_TYPES) {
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

describe('v0.5 combat effects library', () => {
  const combatSheets = new Set(fxManifest.sheets.filter(sheet => sheet.batch === 1).map(sheet => sheet.id));
  const entries = fxManifest.entries.filter(entry => combatSheets.has(entry.sheetId));
  const combatIds = new Set(entries.map(entry => entry.id));

  it('has a strip and metadata for every v0.5 combat effect', () => {
    expect(entries).toHaveLength(30);
    expect(FX_IDS.filter(id => combatIds.has(id)).sort()).toEqual([...combatIds].sort());
    expect(entries.filter(e => !fxUrl(e.id)).map(e => e.id)).toEqual([]);
    const kinds = (list: { kind: string }[]) => list.reduce<Record<string, number>>((m, e) => ({ ...m, [e.kind]: (m[e.kind] ?? 0) + 1 }), {});
    expect(kinds(Object.entries(FX).filter(([id]) => combatIds.has(id)).map(([, fx]) => fx))).toEqual(kinds(entries));
    expect(kinds(entries)).toEqual({ projectile: 8, impact: 15, loop: 7 });
    for (const e of entries) {
      const m = FX[e.id]!;
      expect(m.frames).toBe(e.frames.length);
      expect([m.kind, m.fps, m.loop, m.skillId, m.evolved, m.statusId, m.combo, m.element, m.anchor])
        .toEqual([e.kind, e.fps, e.loop, e.skillId, e.evolved, e.statusId, e.combo, e.element, e.anchor]);
      if (e.kind === 'projectile') expect(m.parts).toEqual(['body', 'trail']);
      else expect(m.parts).toBeUndefined();
    }
  });

  it('fxFor resolves evolved skills, statuses + weaken, combos and the generic six', () => {
    for (const skill of SKILL_IDS) {
      expect(FX[fxFor.evolvedProjectile(skill)!]?.kind, skill).toBe('projectile');
      expect(FX[fxFor.evolvedImpact(skill)!]?.skillId, skill).toBe(skill);
    }
    for (const status of [...STATUS_IDS, 'weaken'] as const) expect(FX[fxFor.statusLoop(status)!]?.kind, status).toBe('loop');
    expect(fxFor.statusLoop('weaken')).toBe('status_weaken');
    expect(fxFor.combo('shatter')).toBe('combo_shatter');
    expect(fxFor.combo('chain_jump')).toBe('combo_chain_jump');
    expect(GENERIC_FX.map(g => fxFor.generic(g))).toEqual([...GENERIC_FX]);
    expect(fxFor.generic('status_burn')).toBeUndefined();
    expect(fxFor.generic('nope')).toBeUndefined();
  });

  it('FxSprite steps impacts once, loops loops, layers projectiles and returns null when unknown', () => {
    const impact = renderToStaticMarkup(createElement(FxSprite, { id: 'fireball_evo_impact' }));
    expect(impact).toContain('v5-fx-impact');
    expect(impact).toContain('width:400%'); // v1.0 QA V1-04: the strip is 4 boxes wide and steps by transform
    expect(impact).not.toContain('background-position-x');
    expect(impact).toContain('steps(4, jump-none)');
    expect(impact).toContain('333ms'); // 4 frames at 12 fps
    expect(impact).toContain('data-play="once"');
    expect(impact).toMatch(/animation:[^"]*v5fx-fade 333ms/);
    expect(impact).toContain('@keyframes v5fx-frames');

    const loop = renderToStaticMarkup(createElement(FxSprite, { id: 'status_burn' }));
    expect(loop).toContain('v5-fx-loop');
    expect(loop).toContain('500ms steps(4, jump-none) 0ms infinite'); // 4 frames at 8 fps
    expect(loop).not.toMatch(/animation:[^"]*v5fx-fade/);
    const fast = renderToStaticMarkup(createElement(FxSprite, { id: 'hit_spark', durationMs: 120, play: 'loop' }));
    expect(fast).toContain('120ms steps(4, jump-none) 0ms infinite');

    const proj = renderToStaticMarkup(createElement(FxSprite, { id: 'meteor_evo_proj', flip: true }));
    expect(proj).toContain('v5-fx-projectile');
    expect(proj.indexOf('class="v5-fx-layer v5-fx-trail"')).toBeGreaterThan(0);
    expect(proj.indexOf('class="v5-fx-layer v5-fx-trail"')).toBeLessThan(proj.indexOf('class="v5-fx-layer v5-fx-body"')); // trail painted behind body
    expect(proj).not.toContain('steps(');
    expect(proj).toContain('scaleX(-1)');
    expect(proj.split(fxUrl('meteor_evo_proj')!).length - 1).toBe(2);

    expect(renderToStaticMarkup(createElement(FxSprite, { id: 'nope' }))).toBe('');
  });
});
