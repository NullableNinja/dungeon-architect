// @vitest-environment jsdom
// Change 20261225-claude-perf-001 (C10, docs/65 B20): the Board Stage is a memo boundary and the Diorama keeps each overlay
// element while its inputs are the same. These check that (1) a board updated step by step shows exactly what a fresh
// board would, (2) the memo ignores only what a raid step rewrites, and (3) a skipped render still calls the latest
// callbacks.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dungeonOf, layoutOf, newDungeon } from '../src/v04/engine/dungeon';
import { startRaid } from '../src/v04/engine/raid';
import { reachableTiles, type ShapeId } from '../src/v04/engine/board';
import { arrange } from '../src/v04/engine/simulate';
import { BoardStage, boardPropsEqual, type BoardStageProps } from '../src/v04/ui/board/BoardStage';
import { setBoardPref } from '../src/v04/ui/board/boardPref';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | null = null, host: HTMLElement | null = null;
afterEach(() => { reactAct(() => root?.unmount()); host?.remove(); root = null; host = null; setBoardPref('diorama'); });

function shaped(shape: ShapeId): CompanyState {
  const c = newCompany('memo');
  const { firstSession: _f, ...d1 } = c.dungeons[0]!;
  return arrange({ ...c, dungeons: [{ ...d1, cleared: true }, { ...newDungeon(c.seed, 2), cleared: true }, newDungeon(c.seed, 3, 0, shape)] }, 3);
}
/**
 * The board as markup, minus inline styles (the frame loop writes transforms into the live DOM) and the landing ring (a
 * hop that ends leaves it for 700 ms: board state, which a freshly mounted board has no history for).
 */
// The landing ring (and S5's paper dust inside it) is a moment after a hop, not board state: dropped from both sides.
const plain = (html: string) => html.replace(/ style="[^"]*"/g, '').replace(/<div class="bs-ring" aria-hidden="true">(?:<span class="ld-dust"[^>]*>(?:<i><\/i>)*<\/span>)?<\/div>/g, '');

function raidProps(c: CompanyState, at: number, extra: Partial<BoardStageProps> = {}): BoardStageProps {
  const d = dungeonOf(c, 3), r = c.raid!;
  return { company: c, d, token: { at, look: r.heroes[0]!.look, classId: r.heroes[0]!.classId, count: r.heroes.length }, reach: reachableTiles(layoutOf(d), at),
    monsterHp: r.monsterHp, gatesDone: r.gatesDone, burnt: r.burnt, onTile: () => {}, onBossRoom: () => {}, ...extra };
}

describe('perf: the Board Stage memo and overlay cache', () => {
  it('a board stepped along the road (hops, reach, forks, a downed monster, a gate) renders what a fresh board renders', () => {
    for (const shape of ['loop', 'run', 'twin'] as ShapeId[]) {
      const c = startRaid(shaped(shape), 3), d = dungeonOf(c, 3), layout = layoutOf(d);
      host = document.createElement('div'); document.body.append(host); root = createRoot(host);
      const fork = layout.links.findIndex(l => l.length > 1);
      const uid = Object.values(d.rooms).flat()[0];
      const steps: BoardStageProps[] = [
        raidProps(c, 0), raidProps(c, 1), raidProps(c, 2, { token: { ...raidProps(c, 2).token!, hopping: true } }), raidProps(c, 3),
        raidProps(c, fork, { forkOptions: layout.links[fork]!, onChoose: () => {}, reach: new Map() }),
        raidProps(c, 4, uid ? { monsterHp: { ...c.raid!.monsterHp, [uid]: 0 } } : {}),
        raidProps(c, 5, { gatesDone: 1, onTile: undefined, onBossRoom: undefined }),
        raidProps(c, 5, { gatesDone: 1, spotlight: 6 }),
      ];
      for (const p of steps) {
        reactAct(() => root!.render(<BoardStage {...p} />));
        // The reference: a board mounted fresh with the same props.
        const fresh = document.createElement('div'), freshRoot = createRoot(fresh);
        reactAct(() => freshRoot.render(<BoardStage {...p} />));
        expect(plain(host.innerHTML), `${shape} at ${p.token?.at}`).toBe(plain(fresh.innerHTML));
        reactAct(() => freshRoot.unmount());
      }
      reactAct(() => root!.unmount()); host.remove(); root = null; host = null;
    }
  });

  it('the memo skips only raid-step churn: the raid and the act stamp on the company, new-but-equal maps and arrays, new callbacks', () => {
    const c = startRaid(shaped('loop'), 3);
    const a = raidProps(c, 2);
    // A raid step: the company's raid and lastActive change, everything else is the same objects; props rebuilt equal.
    const stepped = { ...c, raid: { ...c.raid!, turn: c.raid!.turn + 1 }, lastActive: (c.lastActive ?? 0) + 1000 };
    expect(boardPropsEqual(a, { ...raidProps(stepped, 2), onTile: () => {}, onBossRoom: () => {} })).toBe(true);
    // What the board draws from does count.
    expect(boardPropsEqual(a, raidProps({ ...c, monsters: [...c.monsters] }, 2))).toBe(false);
    expect(boardPropsEqual(a, raidProps({ ...c, rank: c.rank + 1 }, 2))).toBe(false);
    expect(boardPropsEqual(a, raidProps(c, 3))).toBe(false);
    expect(boardPropsEqual(a, { ...a, token: { ...a.token!, hopping: true } })).toBe(false);
    expect(boardPropsEqual(a, { ...a, reach: new Map([...a.reach!, [99, 9]]) })).toBe(false);
    expect(boardPropsEqual(a, { ...a, onTile: undefined })).toBe(false); // a callback appearing or going changes the board
    expect(boardPropsEqual(a, { ...a, gatesDone: 1 })).toBe(false);
    expect(boardPropsEqual(a, { ...a, d: { ...a.d } })).toBe(false);
  });

  it('a render the memo skipped still calls the newest callbacks', () => {
    const c = startRaid(shaped('loop'), 3), layout = layoutOf(dungeonOf(c, 3));
    const fork = layout.links.findIndex(l => l.length > 1), options = layout.links[fork]!;
    host = document.createElement('div'); document.body.append(host); root = createRoot(host);
    const got: string[] = [];
    const base = raidProps(c, fork, { forkOptions: options, reach: new Map() });
    reactAct(() => root!.render(<BoardStage {...base} onChoose={() => got.push('first')} />));
    reactAct(() => root!.render(<BoardStage {...base} onChoose={n => got.push(`second ${n}`)} />)); // equal props: skipped
    const button = host.querySelector<HTMLButtonElement>('button[aria-label^="Send them this way"]')!;
    reactAct(() => button.click());
    expect(got).toEqual([`second ${Math.min(...options)}`]); // the first fork button in tile order
  });
});
