// Endless Dungeon + PvP prototype: real numbers from the golden saves through the v0.30.0 engine. No rule is changed.
// Run from the repo root: npx vitest run --config docs/proposals/redesign-v2/endless/data/vitest.config.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { decodeSave } from '../../../../../src/v04/engine/save';
import { monsterPower } from '../../../../../src/v04/engine/staffing';
import { monsterText } from '../../../../../src/v04/engine/content';
import { themeText, trapText } from '../../../../../src/v04/engine/content05';
import { dungeonName, raidPot, partiesToClear, boardSize, heroLevel, soulsPerHour } from '../../../../../src/v04/engine/data05';
import { dungeonOf, stationedIn } from '../../../../../src/v04/engine/dungeon';
import { SHAPE_IDS, SHAPE_TEXT, SHAPE_MIN, CHORD_LENGTH, boardLayout, checkLayout } from '../../../../../src/v04/engine/board';
import { THEME_IDS, TRAP_IDS } from '../../../../../src/v04/engine/types';
import { DEPTH_SHAPES } from '../../../../../src/v04/engine/dungeon';
import { PROJECTS, projectsOpen, deepestCleared, bestDungeon, startOvertime, clockIn, crewStamina, floorParty, floorPay, overtimeBest } from '../../../../../src/v04/engine/projects';
import { FRANCHISE, dungeonPermits, permitsLeft } from '../../../../../src/v04/engine/franchise';
import { CLASSES } from '../../../../../src/v04/engine/data';

const SAVES = ['fresh', '3h', '8h', '20h', 'v022-40h'];
const NOW = Date.UTC(2026, 11, 26, 18);
const safe = <T>(f: () => T, d: T): T => { try { return f(); } catch (e) { return d; } };
const OUT = 'docs/proposals/redesign-v2/endless/data.js';

test('extract', () => {
  const saves: Record<string, unknown> = {};
  for (const name of SAVES) {
    const c = decodeSave(JSON.stringify(JSON.parse(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'))));
    const posted = new Map<string, string>();
    for (const d of c.dungeons) for (const uid of stationedIn(d)) posted.set(uid, `D${d.n}`);
    const mons = c.monsters.map(m => ({ uid: m.uid, name: m.name ?? monsterText(m.type).name, type: m.type, typeName: monsterText(m.type).name, level: m.level, rarity: m.rarity ?? null, power: monsterPower(c, m), look: m.look ?? null, post: posted.get(m.uid) ?? null })).sort((a, b) => b.power - a.power);
    const deep = deepestCleared(c);
    const front = c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!;
    const fd = dungeonOf(c, front.n);
    const out: Record<string, unknown> = {
      save: name, gold: c.gold, souls: c.souls, bones: c.bones ?? 0, gems: (c as any).gems ?? 0, rank: c.rank,
      divisions: Object.keys((c as any).divisions ?? {}), deepestCleared: deep, dungeons: c.dungeons.length, frontier: { n: front.n, theme: front.theme, name: dungeonName(front.n, themeText(front.theme).name), shape: front.shape ?? 'ring', tiles: fd.tiles.map(t => t.trap ? `trap:${t.trap}` : t.kind), size: fd.tiles.length, permits: safe(() => dungeonPermits(fd), null), permitsLeft: safe(() => permitsLeft(fd), null) },
      pot: { frontierRaid1: raidPot(front.n, 1, false), deepestRaid1: deep ? raidPot(deep, 1, false) : 0, frontierChampion: raidPot(front.n, partiesToClear(front.n), true) },
      partiesToClear: partiesToClear(front.n), soulsPerHourDeepest: deep ? Math.round(soulsPerHour(deep) * 10) / 10 : 0,
      monsterCount: mons.length, postedCount: posted.size, monsters: mons.slice(0, 24),
      projectsOpen: projectsOpen(c), bestDungeon: bestDungeon(c), overtimeBest: Object.fromEntries(c.dungeons.map(d => [d.n, overtimeBest(c, d.n)]).filter(([, v]) => v)),
      projects: c.projects ?? null,
      dungeonList: c.dungeons.map(d => ({ n: d.n, theme: d.theme, shape: d.shape ?? 'ring', cleared: d.cleared, staff: stationedIn(d).length, name: dungeonName(d.n, themeText(d.theme).name) })),
    };
    // A real Overtime shift, floor by floor, on the saves where Special Projects are open.
    if (projectsOpen(c)) {
      let s = safe(() => startOvertime({ ...c, raid: null }, NOW), null as any);
      const floors: unknown[] = [];
      if (s) {
        const o0 = s.projects.overtime;
        out.overtimeStart = { n: o0.n, crew: o0.crew.map((u: string) => mons.find(m => m.uid === u)?.name ?? u) };
        for (let g = 0; g < 60 && !s.projects.overtime.done; g++) {
          const f = s.projects.overtime.floor;
          const party = floorParty(s, s.projects.overtime.n, s.projects.overtime.run, f).map(h => ({ name: h.name, cls: CLASSES[h.classId]?.name ?? h.classId, level: h.level, hp: h.hp, maxHp: h.maxHp }));
          s = clockIn(s);
          const o = s.projects.overtime;
          floors.push({ floor: f, party, won: o.last.won, gate: o.last.gate, souls: o.last.souls, bones: o.last.bones, crate: o.last.crate, stamina: crewStamina(s, o, o.n), bank: { ...o.bank } });
        }
      }
      out.overtimeRun = floors;
      out.floorPay = Object.fromEntries([1, 6, 12, 18, 24, 28].map(n => [n, floorPay(n, 1)]));
    }
    saves[name] = out;
  }
  const layouts: Record<string, unknown> = {};
  for (const shape of SHAPE_IDS) for (const size of [24, 26, 28, 30, 32, 34, 36, 38, 40]) {
    if (size < SHAPE_MIN[shape]) continue;
    const L = boardLayout(size, CHORD_LENGTH, shape);
    layouts[`${shape}:${size}`] = { shape, size, aspect: L.aspect, ring: L.ring, end: L.end, hub: (L as any).hub ?? null, pos: L.pos.map(p => [Math.round(p.x * 1000) / 1000, Math.round(p.y * 1000) / 1000]), links: L.links, branches: L.branches.map(b => ({ fork: b.fork, join: b.join, label: b.label, nodes: b.nodes })), problems: checkLayout(L, size) };
  }
  const data = {
    source: 'golden saves (tests/fixtures/saves) through the v0.30.0 engine; generated by data/extract.ts, do not edit',
    saves, layouts,
    shapes: SHAPE_IDS.map(id => ({ id, ...SHAPE_TEXT[id], min: SHAPE_MIN[id] })),
    themes: THEME_IDS.map(id => ({ id, name: themeText(id).name, shapes: DEPTH_SHAPES[id] })),
    traps: TRAP_IDS.map(id => ({ id, name: trapText(id).name })),
    boardSizes: [1, 2, 4, 7, 9].map(n => ({ n, size: boardSize(n) })),
    heroLevel: [1, 6, 12, 18, 24].map(n => ({ n, level: heroLevel(n, 1) })),
    overtime: PROJECTS.overtime, tickets: PROJECTS.tickets, franchise: { permitsBase: FRANCHISE.permitsBase, permitsPerDungeon: FRANCHISE.permitsPerDungeon, permitsMax: FRANCHISE.permitsMax, minimum: FRANCHISE.minimum, maximum: FRANCHISE.maximum },
  };
  writeFileSync(OUT, '// Endless Dungeon prototype data. Generated by data/extract.ts from the golden saves; do not edit.\nwindow.ED_DATA = ' + JSON.stringify(data) + ';\n');
});
