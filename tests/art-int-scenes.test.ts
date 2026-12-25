// Art integration of queue items 14, 15 and 16 (docs 56, 57, 52 §10): deterministic battle-scene variants, the seven
// new dungeon themes with save compatibility, and the art each new theme needs.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ART_LIBRARY, sceneVariant, stageVariantFor, stageVariants, type StageKind } from '../src/v04/engine/artLibrary';
import { dungeonName, legacyThemeFor, themeFor, themeVisit } from '../src/v04/engine/data05';
import { themeText } from '../src/v04/engine/content05';
import { DIRECTORS, directorName } from '../src/v04/engine/directors';
import { dropPool } from '../src/v04/engine/heroes';
import { newDungeon } from '../src/v04/engine/dungeon';
import { decodeSave } from '../src/v04/engine/save';
import { ROOM_NAMES } from '../src/v04/engine/content07';
import { directorText } from '../src/v04/engine/text07';
import { ORIGINAL_THEME_IDS, THEME_IDS, TILE_IDS, type ThemeId } from '../src/v04/engine/types';
import {
  battleStageFile, battleStageFloor, battleStageUrl, boardBackgroundUrl, boardKitUrl, directorPortraitUrl, directorStripUrl,
  kitTileUrl, stageUrl, supervisorPortraitUrl,
} from '../src/v04/ui/art05';
import { v05File } from '../src/v04/ui/artFiles';

const KINDS: readonly StageKind[] = ['battle', 'boss_mini', 'boss_mid', 'boss_final'];
const NEW_THEMES = ['parking', 'callcentre', 'servers', 'hr', 'marketing', 'legal', 'executive'] as const;
const KITS = [...THEME_IDS, 'postal', 'kitchen'];
const DIRECTORY = 'tests/fixtures/saves';
// The v0.22 save gate's fixtures (v022-*, 20261225-claude-qa-rex-001) were made on the 13-theme build: no old cycle to keep.
const FIXTURES = (readdirSync(DIRECTORY) as string[]).filter(name => name.endsWith('.json') && !name.startsWith('v022-')).sort();
/** dungeonName as it was before doc 57 (six-theme cycle), for the save-compatibility check. */
const oldName = (n: number, name: string) => (n > 6 ? `${name} ${'I'.repeat(Math.min(3, Math.ceil(n / 6)))}` : name);

describe('battle scene variants (doc 56, queue item 14)', () => {
  it('sceneVariant is a pure, in-range function of the dungeon number and tile', () => {
    for (const kind of KINDS) for (let n = 1; n <= 60; n++) for (let tile = 0; tile < 40; tile++) {
      const v = sceneVariant(4, kind, n, tile);
      expect(Number.isInteger(v) && v >= 0 && v < 4).toBe(true);
      expect(sceneVariant(4, kind, n, tile)).toBe(v);
    }
    // Pinned values: a change here would move every saved room to another scene.
    expect([1, 2, 3, 7, 14].map(n => sceneVariant(4, 'battle', n, 5))).toEqual([3, 2, 1, 1, 3]);
    expect([1, 2, 3, 7, 14].map(n => sceneVariant(4, 'boss_final', n))).toEqual([2, 1, 0, 0, 2]);
    expect(sceneVariant(1, 'battle', 3, 9)).toBe(0);
    expect(sceneVariant(0, 'boss_final', 3)).toBe(0);
  });
  it('room fights within three tiles never share a scene; every scene is used on a board', () => {
    for (let n = 1; n <= 40; n++) for (let tile = 1; tile < 40; tile++) for (const gap of [1, 2, 3]) {
      expect(sceneVariant(4, 'battle', n, tile), `D${n} t${tile}+${gap}`).not.toBe(sceneVariant(4, 'battle', n, tile + gap));
    }
    for (let n = 1; n <= 20; n++) {
      const d = newDungeon(`scene-${n}`, n);
      const rooms = d.tiles.map((t, i) => (t.kind === 'minion_room' ? i : -1)).filter(i => i >= 0);
      const used = new Set(rooms.map(t => sceneVariant(4, 'battle', n, t)));
      if (rooms.length >= 6) expect(used.size, `D${n} rooms ${rooms}`).toBeGreaterThanOrEqual(3);
    }
  });
  it('boss gates pick by dungeon number; dungeons do not all start on the same scene', () => {
    for (const kind of ['boss_mini', 'boss_mid', 'boss_final'] as const) {
      expect(sceneVariant(4, kind, 5, 0)).toBe(sceneVariant(4, kind, 5, 31)); // the tile is ignored at a gate
      expect(new Set(Array.from({ length: 13 }, (_, i) => sceneVariant(4, kind, i + 1))).size).toBeGreaterThan(1);
    }
    expect(new Set(Array.from({ length: 13 }, (_, i) => sceneVariant(4, 'battle', i + 1, 0))).size).toBeGreaterThan(1);
  });
  it('every kit has four processed scenes per fight kind, v1 under the old name, with floor bands', () => {
    for (const kit of KITS) for (const kind of KINDS) {
      const list = stageVariants(kit, kind);
      expect(list.map(v => v.file), `${kit}/${kind}`).toEqual([`${kit}-${kind}`, `${kit}-${kind}-v2`, `${kit}-${kind}-v3`, `${kit}-${kind}-v4`]);
      for (const v of list) {
        expect(v05File('stages', v.file), v.file).toBeTruthy();
        expect(v.floorTop).toBeGreaterThan(0.5); expect(v.floorTop).toBeLessThan(0.7);
        expect(v.floorTop + v.floorHeight).toBeCloseTo(1, 3);
        expect(v.place.length).toBeGreaterThan(2);
      }
      expect(stageUrl(kit, kind), `${kit}/${kind} v1`).toBeTruthy();
    }
    expect(Object.keys(ART_LIBRARY.biome.variants ?? {}).sort()).toEqual([...KITS].sort());
  });
  it('a room keeps its scene: the URL, file and floor follow the variant; without a scene the single-stage path stands', () => {
    const scene = { dungeon: 2, tile: 7 };
    const v = stageVariantFor('crypt', 'battle', 2, 7)!;
    expect(battleStageFile('crypt', undefined, scene)).toBe(v.file);
    expect(battleStageUrl('crypt', undefined, scene)).toBe(v05File('stages', v.file));
    expect(battleStageFloor('crypt', undefined, scene)?.floorTop).toBe(v.floorTop);
    expect(battleStageUrl('crypt', undefined, { dungeon: 2, tile: 8 })).not.toBe(battleStageUrl('crypt', undefined, scene));
    // No scene: the kit's v1 stage as before (BattleView's AuditView and Site Visit callers pass none).
    expect(battleStageUrl('tower')).toBe(stageUrl('tower', 'battle'));
    expect(battleStageUrl('tower', 'final')).toBe(stageUrl('tower', 'boss_final'));
    // A kit with no variants keeps the old path.
    expect(battleStageUrl('nowhere', undefined, scene)).toBeUndefined();
    expect(battleStageFile('nowhere', undefined, scene)).toBeUndefined();
  });
});

describe('seven new dungeons (doc 57, queue item 15)', () => {
  it('THEME_IDS climbs the company in doc 57 order; themeFor cycles 13, D14 is Basement II', () => {
    expect(THEME_IDS).toEqual([...ORIGINAL_THEME_IDS, ...NEW_THEMES]);
    expect([7, 8, 9, 10, 11, 12, 13, 14, 27].map(themeFor)).toEqual([...NEW_THEMES, 'basement', 'basement']);
    expect(dungeonName(14, themeText('basement').name)).toBe(`${themeText('basement').name} II`);
    expect(dungeonName(27, themeText('basement').name)).toBe(`${themeText('basement').name} III`);
    expect(dungeonName(7, themeText('parking').name)).toBe('Level B13');
    expect(newDungeon('x', 7).theme).toBe('parking');
  });
  it('golden saves: every existing dungeon keeps its stored theme and its name', () => {
    let checked = 0;
    for (const file of FIXTURES) {
      const raw = JSON.parse(readFileSync(`${DIRECTORY}/${file}`, 'utf8')) as { company: { dungeons: { n: number; theme: string }[] } };
      const company = decodeSave(JSON.stringify(raw));
      for (const d of raw.company.dungeons) {
        const now = company.dungeons.find(x => x.n === d.n)!;
        expect(now.theme, `${file} D${d.n}`).toBe(d.theme);
        expect(dungeonName(now.n, themeText(now.theme).name), `${file} D${d.n}`).toBe(oldName(d.n, themeText(d.theme as ThemeId).name));
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(40);
  });
  it('a save without stored themes repairs to the six-theme cycle it was made under', () => {
    const raw = JSON.parse(readFileSync(`${DIRECTORY}/20h.json`, 'utf8')) as { company: { dungeons: { n: number; theme?: string }[] } };
    const before = raw.company.dungeons.map(d => d.theme);
    for (const d of raw.company.dungeons) delete d.theme;
    const company = decodeSave(JSON.stringify(raw));
    expect(company.dungeons.map(d => d.theme)).toEqual(before);
    expect(company.dungeons.map(d => legacyThemeFor(d.n))).toEqual(before);
    expect(themeVisit(7, 'basement')).toBe(2);
    expect(themeVisit(13, 'basement')).toBe(3);
  });
  it('loot pools are unchanged for every dungeon number (keyed by the original cycle)', () => {
    for (let n = 1; n <= 26; n++) expect(dropPool(n)).toEqual(dropPool(((n - 1) % 6) + 1));
  });
  it('each new theme has its draft text, Lord, room names and provisional Director spec', () => {
    for (const id of NEW_THEMES) {
      const t = themeText(id);
      expect(t.id).toBe(id);
      const draft = JSON.parse(readFileSync(`art-source/director-library/v1/${id}.json`, 'utf8')) as { dungeon: Record<string, string>; director: Record<string, unknown> };
      for (const k of ['name', 'description', 'lordName', 'managerName', 'managerTitle', 'managerLine']) expect(t[k as keyof typeof t], `${id}.${k}`).toBe(draft.dungeon[k]);
      expect(directorName(id)).toBe(draft.dungeon.lordName);
      const text = directorText(id);
      expect(text.title).toBe(draft.director.title);
      expect(text.lines.join.length).toBe(2);
      expect(DIRECTORS[id].aura && DIRECTORS[id].ability).toBeTruthy();
      expect(new Set(ROOM_NAMES[id]).size).toBeGreaterThanOrEqual(8); // doc 55: 8 to 12 a theme
    }
    expect(directorText('servers').abilityName.length).toBeLessThanOrEqual(24);
  });
  it('each new theme has its art: tiles, Lord strip and bust, supervisor bust, board backdrop and board kit', () => {
    for (const id of NEW_THEMES) {
      expect(directorStripUrl(id), id).toBeTruthy();
      expect(directorPortraitUrl(id), id).toBeTruthy();
      expect(supervisorPortraitUrl(id), id).toBeTruthy();
      expect(boardBackgroundUrl(id), id).toBeTruthy();
      expect(ART_LIBRARY.biome.tiles[id]?.length, id).toBe(16);
      for (const tile of TILE_IDS) expect(kitTileUrl(id, tile), `${id}/${tile}`).toBeTruthy();
      const kit = ART_LIBRARY.boardKit?.[id] ?? [];
      expect(kit.length, id).toBe(29);
      for (const id of kit) expect(boardKitUrl(id), id).toBeTruthy();
    }
    // doc 60 §1 (PR #71): the six original themes' supervisors are the redesign busts
    for (const id of ORIGINAL_THEME_IDS) expect(supervisorPortraitUrl(id)).toBe(v05File('ui', `bust-supervisor-${id}`));
  });
  it('docs 53 + 57: every board kit piece (479 ids over 15 kits and the shared kit) is processed to boardkit/', () => {
    const manifest = JSON.parse(readFileSync('art-source/board-library/manifest.json', 'utf8')) as { entries: { id: string }[] };
    const listed = Object.values(ART_LIBRARY.boardKit ?? {}).flat();
    expect(manifest.entries).toHaveLength(479);
    expect([...listed].sort()).toEqual(manifest.entries.map(e => e.id).sort());
    for (const id of listed) expect(boardKitUrl(id), id).toBeTruthy();
    for (const kit of [...ORIGINAL_THEME_IDS, 'postal', 'kitchen']) expect(ART_LIBRARY.boardKit?.[kit]?.length, kit).toBeGreaterThanOrEqual(29);
  });
});
