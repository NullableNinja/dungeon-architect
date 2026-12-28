// @vitest-environment jsdom
// S2 × S7 (docs/96, the calm raid): decisions are made on the board. A paused Red Tape roll lights each landing tile as the
// button (named by the whole choice, ≥ 44 px), with one short tag ("Trap · −58 each · 1 tape"); everything else steps back.
// A fork's corridors carry where they land.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dungeonOf, layoutOf, newDungeon, type DungeonState } from '../src/v04/engine/dungeon';
type TileState = DungeonState['tiles'][number];
import { walk } from '../src/v04/engine/board';
import { pendingDie, startRaid, type RaidState } from '../src/v04/engine/raid';
import { BoardStage } from '../src/v04/ui/board/BoardStage';
import { forkTags, landingTag, redTapeChoices } from '../src/v04/ui/raid/boardChoices';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); });

function opened(seed: string): CompanyState {
  const c = newCompany(seed);
  const { firstSession: _f, ...d1 } = c.dungeons[0]!;
  return { ...c, dungeons: [{ ...d1, cleared: true }, { ...newDungeon(c.seed, 2, 0), cleared: true }] };
}
const setRaid = (c: CompanyState, patch: Partial<RaidState>): CompanyState => ({ ...c, raid: { ...c.raid!, ...patch } });
/** A raid parked where every roll lands on one tile (no fork in reach), with a middle die and Red Tape to spend; +1 is a trap. */
function paused(): { c: CompanyState; die: number; plus: number } {
  for (let i = 0; i < 50; i++) {
    const c0 = startRaid(opened(`s2-bc-${i}`), 1), die = pendingDie(c0)!, layout = layoutOf(dungeonOf(c0, 1));
    const pos = layout.links.findIndex((_, p) => p > 0 && p < layout.ring && [1, 2, 3, 4, 5, 6].every(n => !walk(layout, p, n).stop && !walk(layout, p, n).path.includes(0)));
    if (die < 2 || die > 5 || pos <= 0) continue;
    const plus = walk(layout, pos, die + 1).path.at(-1)!;
    const c = setRaid({ ...c0, dungeons: c0.dungeons.map(d => (d.n === 1 ? { ...d, tiles: d.tiles.map((t, j) => (j === plus ? { kind: 'trap', trap: 'spikes', level: 1 } as TileState : t)) } : d)) }, { pos, redTape: 2 });
    return { c, die, plus };
  }
  throw new Error('no seed');
}

describe('the Red Tape choices', () => {
  it('one per landing tile, Keep first; a bend says it costs a token; the label says the whole choice', () => {
    const { c, die, plus } = paused();
    const ch = redTapeChoices(c);
    expect(ch.map(x => x.nudge)).toEqual([0, -1, 1]);
    expect(new Set(ch.map(x => x.tile)).size).toBe(ch.length);
    const trap = ch.find(x => x.tile === plus)!;
    expect(trap.tag).toMatch(/^Spend 1 tape · Trap · −[\d.]+[KMB]? each$/); // the lead: each tag leads with its choice
    expect(trap.label).toMatch(new RegExp(`^One more, for one Red Tape: move ${die + 1}, lands on `)); // S7's words (the prompt-line side)
    expect(ch[0]!.label).toMatch(new RegExp(`^Keep the roll: move ${die}, lands on `));
    expect(ch[0]!.tag).toMatch(/^Keep · /);
    expect(ch[0]!.tag).not.toContain('tape');
  });
  it('two bends landing on alike tiles say which way each goes (Q3: no two tags alike)', () => {
    const { c: c0, die } = paused();
    const layout = layoutOf(dungeonOf(c0, 1)), minus = walk(layout, c0.raid!.pos, die - 1).path.at(-1)!, plus = walk(layout, c0.raid!.pos, die + 1).path.at(-1)!;
    const fire = { kind: 'campfire', level: 1 } as TileState;
    const c = { ...c0, dungeons: c0.dungeons.map(d => (d.n === 1 ? { ...d, tiles: d.tiles.map((t, j) => (j === plus || j === minus ? fire : t)) } : d)) };
    const ch = redTapeChoices(c);
    expect(ch.find(x => x.nudge === 1)!.tag).toMatch(/^Spend 1 tape · Campfire · .+ · one more$/);
    expect(ch.find(x => x.nudge === -1)!.tag).toMatch(/^Spend 1 tape · Campfire · .+ · one less$/);
    expect(new Set(ch.map(x => x.tag)).size).toBe(ch.length);
    expect(ch.find(x => x.nudge === 0)!.tag).not.toMatch(/one (more|less)$/);
  });

  it('on the board: each choice is its tag, a button named by the choice (at least 44 px); its tile is not a button; the rest steps back', async () => {
    const { c, die } = paused();
    const ch = redTapeChoices(c);
    const picked: number[] = [];
    await reactAct(async () => { root.render(<BoardStage company={c} d={dungeonOf(c, 1)} token={{ at: c.raid!.pos, look: c.raid!.heroes[0]!.look, classId: c.raid!.heroes[0]!.classId, count: 1 }} choices={ch} onChoice={t => picked.push(t)} />); });
    expect(host.querySelector('.bs-stage')!.hasAttribute('data-choosing')).toBe(true);
    for (const x of ch) {
      const b = host.querySelector<HTMLButtonElement>(`button[data-choice="${x.tile}"]`)!;
      expect(b, `tile ${x.tile}`).toBeTruthy();
      expect(b.getAttribute('aria-label')).toBe(x.label);
      expect(b.textContent).toBe(x.tag);
      expect(b.hasAttribute('data-choice-tag')).toBe(true);
      // Q3's calm gate: the tile itself is not a second target (two neighbouring tiles covered each other's).
      const tile = host.querySelector(`[data-tile="${x.tile}"]`)!;
      expect(tile.tagName).not.toBe('BUTTON');
      expect(tile.classList.contains('bs-choice')).toBe(true);
    }
    reactAct(() => host.querySelector<HTMLButtonElement>(`button[data-choice="${ch[2]!.tile}"]`)!.click());
    expect(picked).toEqual([ch[2]!.tile]);
  });
});

describe('fork corridors carry where they land', () => {
  it('each option is tagged with its landing (or "Another fork")', () => {
    const { c } = paused();
    const r = c.raid!, layout = layoutOf(dungeonOf(c, 1));
    const at = layout.links.findIndex(l => l.length > 1);
    expect(at).toBeGreaterThanOrEqual(0);
    const options = layout.links[at]!;
    const tags = forkTags(c, { ...r, stage: 'fork', fork: { at, options, steps: 2, die: 2 } });
    expect(Object.keys(tags).map(Number).sort()).toEqual([...options].sort());
    for (const o of options) {
      const w = walk(layout, at, 2, o);
      expect(tags[o]).toBe(w.stop ? 'Another fork' : landingTag(c, r, w.path.at(-1)!));
    }
  });
});
