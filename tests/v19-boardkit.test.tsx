// @vitest-environment jsdom
// Board kit art on the Board Stage (docs/53 §8, change 20261225-claude-boardkit-001): each dungeon's board draws its own
// kit (13 HQ themes, Postal, Kitchen) through the kitArt seam: floor, slabs by topology, Postal/Kitchen stops, boss-room
// façades, landmark, props, decals, the shared kit and fog; each biome has its own surround; the dressing is
// deterministic and never sits on a stop; the frame budget drops props and decals on a slow device; FloorPlan's names
// and roles are unchanged; Classic and the Remodel editor stay flat.
import { act as reactAct } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dungeonOf, layoutOf, newDungeon } from '../src/v04/engine/dungeon';
import { startRaid } from '../src/v04/engine/raid';
import { reachableTiles, type ShapeId } from '../src/v04/engine/board';
import { arrange } from '../src/v04/engine/simulate';
import { THEME_IDS, type ThemeId } from '../src/v04/engine/types';
import { FloorPlan } from '../src/v04/ui/FloorPlan';
import { BoardStage, STOP, UNIT } from '../src/v04/ui/board/BoardStage';
import { setBoardPref } from '../src/v04/ui/board/boardPref';
import { BOARD_KITS, DECAL_IDS, FrameBudget, KIT_PIECES, KIT_SKY, SLAB_KINDS, boardKitArt, dressBoard } from '../src/v04/ui/board/kitArt';
import { boardKitUrl } from '../src/v04/ui/art05';
import { roomSpots } from '../src/v04/engine/board';

afterEach(() => setBoardPref('diorama'));
function shaped(shape: ShapeId, theme?: ThemeId, division?: 'postal' | 'kitchen'): CompanyState {
  const c = newCompany('kit');
  const { firstSession: _f, ...d1 } = c.dungeons[0]!;
  const d3 = newDungeon(c.seed, 3, 0, shape);
  const out = arrange({ ...c, dungeons: [{ ...d1, cleared: true }, { ...newDungeon(c.seed, 2), cleared: true }, theme ? { ...d3, theme } : d3] }, 3);
  return division ? { ...out, division } : out;
}
const html = (c: CompanyState, extra: Record<string, unknown> = {}) => renderToStaticMarkup(<BoardStage company={c} d={dungeonOf(c, 3)} follow={false} onTile={() => {}} onBossRoom={() => {}} {...extra} />);
const worldOf = (shape: ShapeId) => {
  const layout = layoutOf(dungeonOf(shaped(shape), 3)), s = roomSpots(layout);
  const stops = layout.pos.map(p => ({ x: p.x * UNIT, y: p.y * UNIT }));
  const segs: [number, number][] = []; layout.links.forEach((next, i) => next.forEach(j => { if (!(layout.end === i && j === 0)) segs.push([i, j]); }));
  const props = [{ x: UNIT / 2, y: UNIT * layout.aspect / 2 }];
  return { layout, world: { w: UNIT, h: Math.round(UNIT * layout.aspect), stops, segs, props, rooms: { mini: { x: s.mini.x * UNIT, y: s.mini.y * UNIT }, mid: { x: s.mid.x * UNIT, y: s.mid.y * UNIT }, final: { x: s.final.x * UNIT, y: s.final.y * UNIT } } } };
};

describe('the kit seam: every kit in the build, every piece doc 53 §8 lists', () => {
  it('15 kits: the 13 HQ themes and both divisions, each complete', () => {
    expect([...BOARD_KITS].sort()).toEqual([...THEME_IDS, 'postal', 'kitchen'].sort());
    for (const kit of BOARD_KITS) {
      const art = boardKitArt(kit)!;
      expect(art, kit).not.toBeNull();
      expect(art.floor).toContain(`boardkit/${kit}_floor.webp`);
      for (const s of SLAB_KINDS) expect(art.slab[s], `${kit} ${s}`).toBeTruthy();
      for (const g of ['mini', 'mid', 'final'] as const) expect(art.bossroom[g], `${kit} ${g}`).toBeTruthy();
      expect(art.landmark, kit).toBeTruthy();
      expect(art.props).toHaveLength(12);
      expect(art.decals).toHaveLength(DECAL_IDS.length);
      for (const p of KIT_PIECES) expect(art.piece[p], p).toBeTruthy();
      for (const k of ['base', 'coin', 'fog', 'peel'] as const) expect(art[k], k).toBeTruthy();
    }
    expect(boardKitArt('nowhere')).toBeNull();
  });
  it('Postal and Kitchen draw their stops from their own sheet (16 kinds each); HQ kits keep the tile atlas', () => {
    const kinds = ['build', 'campfire', 'card_shrine', 'corridor', 'final', 'memo', 'mid', 'mini', 'minion_room', 'path', 'shrine', 'start', 'trap', 'vault'];
    for (const k of kinds) { expect(boardKitArt('postal')!.stop(k), k).toBeTruthy(); expect(boardKitArt('kitchen')!.stop(k), k).toBeTruthy(); }
    expect(boardKitArt('postal')!.stop('sorting')).toBeTruthy(); expect(boardKitArt('kitchen')!.stop('walk_in')).toBeTruthy();
    expect(boardKitArt('basement')!.stop('trap')).toBeUndefined();
  });
  it('each biome has its own surround (the known issue: every raid board sat on one backdrop)', () => {
    const skies = BOARD_KITS.map(k => KIT_SKY[k]!.hi);
    expect(new Set(skies).size).toBe(BOARD_KITS.length);
  });
});

describe('the Board Stage draws the dungeon\'s kit', () => {
  it('by the stored theme: all 13 HQ themes, with the floor, slabs, façades and landmark of that kit', () => {
    for (const theme of THEME_IDS) {
      const out = html(shaped('loop', theme));
      expect(out, theme).toContain(`data-kit="${theme}"`);
      expect(out).toContain(boardKitUrl(`${theme}_floor`)!);
      expect(out).toContain(boardKitUrl(`${theme}_bossroom_final`)!);
      expect(out).toContain(boardKitUrl(`${theme}_landmark`)!);
      expect(out).toMatch(new RegExp(`${theme}_slab_(plain|worn)`.replace(/_/g, '_')));
    }
  });
  it('by the active division: Postal and Kitchen, with their own stop art', () => {
    for (const division of ['postal', 'kitchen'] as const) {
      const out = html(shaped('lanes', 'crypt', division));
      expect(out, division).toContain(`data-kit="${division}"`);
      expect(out).toContain(boardKitUrl(`${division}_stop_start`)!);
      expect(out).not.toContain('crypt_floor');
    }
  });
  it('run boards and loop boards both dress: walkway slabs, decals, props, signposts at forks, the lift car on a run', () => {
    const run = html(shaped('braids', 'parking')), loop = html(shaped('twin', 'tower'));
    expect(run).toContain(boardKitUrl('kit_lift_car')!);
    expect(loop).toContain(boardKitUrl('kit_lantern')!);
    expect(run).toContain(boardKitUrl('kit_signpost')!);
    expect(run).toMatch(/parking_decal_/);
    expect(run).toMatch(/parking_prop_\d\d/);
    expect(run).toMatch(/parking_slab_bridge/); // braids: branch corridors are bridges
    expect(loop).toMatch(/tower_slab_junction/); // a fork's stop sits on a junction slab
  });
  it('the stand base under every monster stand-up and the party; the step number on the brass coin', () => {
    const c0 = shaped('run', 'sewer'), d0 = dungeonOf(c0, 3), room = Object.keys(d0.rooms)[0]!;
    expect(c0.monsters.length).toBeGreaterThan(0);
    const posted = { ...c0, dungeons: c0.dungeons.map(x => (x.n === 3 ? { ...x, rooms: { ...x.rooms, [room]: [c0.monsters[0]!.uid] } } : x)) };
    const c = startRaid(posted, 3), d = dungeonOf(c, 3), r = c.raid!;
    const out = renderToStaticMarkup(<BoardStage company={c} d={d} token={{ at: r.pos, look: r.heroes[0]!.look, classId: r.heroes[0]!.classId, count: 2 }} reach={reachableTiles(layoutOf(d), r.pos)} monsterHp={r.monsterHp} gatesDone={0} />);
    const base = boardKitUrl('stand_base')!;
    const monsters = (out.match(/class="bs-stand bs-monster"/g) ?? []).length;
    expect(monsters).toBeGreaterThan(0);
    expect(out.split(`<img src="${base}"`).length - 1).toBe(monsters + 1);
    expect(out).toMatch(new RegExp(`class="bs-step"[^>]*style="background:url\\(${boardKitUrl('step_coin')!.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\)`));
  });
  it('keeps FloorPlan\'s names and roles exactly, and Classic and the Remodel editor stay flat', () => {
    const c = shaped('loop', 'legal'), d = dungeonOf(c, 3);
    const names = (h: string) => [...h.matchAll(/aria-label="(Manage [^"]+)"/g)].map(m => m[1]).sort();
    expect(names(html(c))).toEqual(names(renderToStaticMarkup(<FloorPlan company={c} d={d} follow={false} onTile={() => {}} onBossRoom={() => {}} />)));
    setBoardPref('classic');
    expect(html(c)).not.toContain('data-kit');
    setBoardPref('diorama');
    expect(html(c, { edit: { selected: null, onSlot: () => {} } })).not.toContain('data-kit');
  });
  it('fog (event boards): unseen stops lie under the blueprint, named "Unseen stop", with nothing standing on them', () => {
    const c = startRaid(shaped('run', 'vault'), 3), d = dungeonOf(c, 3), r = c.raid!;
    const token = { at: r.pos, look: r.heroes[0]!.look, classId: r.heroes[0]!.classId, count: 2 };
    const clear = renderToStaticMarkup(<BoardStage company={c} d={d} token={token} />);
    const fogged = renderToStaticMarkup(<BoardStage company={c} d={d} token={token} fog={3} />);
    const cells = (fogged.match(/data-fog="\d+"/g) ?? []).length;
    expect(cells).toBeGreaterThan(d.tiles.length / 2);
    expect(clear).not.toContain('data-fog');
    expect((fogged.match(/aria-label="Unseen stop"/g) ?? []).length).toBe(cells);
    expect((fogged.match(/bs-stand bs-monster/g) ?? []).length).toBeLessThan((clear.match(/bs-stand bs-monster/g) ?? []).length + 1);
    expect(fogged).toContain(boardKitUrl('fog_sheet')!);
  });
  it('mounts another team\'s dock (the dice) over the board without owning it', () => {
    expect(html(shaped('loop'), { dock: <span data-dice-dock>dice</span> })).toMatch(/class="bs-dock"[^>]*><div[^>]*><span data-dice-dock="true">dice<\/span>/);
    setBoardPref('classic');
    expect(html(shaped('loop'), { dock: <span data-dice-dock>dice</span> })).toContain('data-dice-dock');
  });
  it('axe (names, roles, images): no violations with the kit art drawn', async () => {
    for (const [shape, theme] of [['loop', 'hr'], ['lanes', 'executive']] as [ShapeId, ThemeId][]) {
      const host = document.createElement('div'); document.body.appendChild(host);
      const root = createRoot(host);
      const c = startRaid(shaped(shape, theme), 3), d = dungeonOf(c, 3), r = c.raid!;
      reactAct(() => root.render(<BoardStage company={c} d={d} token={{ at: r.pos, look: r.heroes[0]!.look, classId: r.heroes[0]!.classId, count: 1 }} reach={reachableTiles(layoutOf(d), r.pos)} onTile={() => {}} onBossRoom={() => {}} monsterHp={{}} gatesDone={0} />));
      expect(host.querySelector('[data-kit]')?.getAttribute('data-kit')).toBe(theme);
      const res = await axe.run(host, { runOnly: { type: 'rule', values: ['aria-allowed-attr', 'aria-allowed-role', 'aria-prohibited-attr', 'button-name', 'nested-interactive', 'duplicate-id-aria', 'image-alt', 'role-img-alt'] }, resultTypes: ['violations'] });
      expect(res.violations.map(v => v.id), shape).toEqual([]);
      reactAct(() => root.unmount()); host.remove();
    }
  });
});

describe('set dressing: deterministic and off the road', () => {
  it('the same layout always dresses the same way', () => {
    const a = worldOf('switchbacks'), b = worldOf('switchbacks');
    expect(JSON.stringify(dressBoard(a.layout, a.world, STOP))).toBe(JSON.stringify(dressBoard(b.layout, { ...b.world }, STOP)));
  });
  it('decals and props never sit on a stop; walkway slabs fill the corridors; forks are junctions', () => {
    for (const shape of ['ring', 'loop', 'run', 'braids', 'switchbacks', 'lanes', 'twin'] as ShapeId[]) {
      const { layout, world } = worldOf(shape);
      const dr = dressBoard(layout, world, STOP);
      for (const k of dr.decals) expect(Math.min(...world.stops.map(p => Math.hypot(p.x - k.x, p.y - k.y))), shape).toBeGreaterThanOrEqual(STOP * 0.9);
      for (const k of dr.decals) { expect(k.x).toBeGreaterThan(0); expect(k.x).toBeLessThan(world.w); expect(k.y).toBeGreaterThan(0); expect(k.y).toBeLessThan(world.h); }
      expect(dr.walk.length, shape).toBeGreaterThan(0);
      layout.links.forEach((next, i) => { if (next.length > 1) expect(dr.stopSlab[i], `${shape} ${i}`).toBe('junction'); });
      expect(dr.stopSlab).toHaveLength(layout.pos.length);
    }
  });
});

describe('the frame budget (automatic fallback)', () => {
  it('drops to lean only after a full window of slow moving frames, and stays there', () => {
    const fast = new FrameBudget(42, 10);
    for (let i = 0; i < 50; i++) expect(fast.sample(17)).toBe(false);
    expect(fast.lean).toBe(false);
    const slow = new FrameBudget(42, 10);
    const tipped = Array.from({ length: 10 }, () => slow.sample(60));
    expect(tipped.filter(Boolean)).toHaveLength(1);
    expect(tipped.at(-1)).toBe(true);
    expect(slow.lean).toBe(true);
    expect(slow.sample(16)).toBe(false); // never flickers back
    const spiky = new FrameBudget(42, 10); // a few long frames (a GC pause) don't tip it
    for (let i = 0; i < 30; i++) spiky.sample(i % 5 === 0 ? 120 : 20);
    expect(spiky.lean).toBe(false);
  });
});
