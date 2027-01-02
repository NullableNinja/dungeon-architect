// H1 fh-h1-038 (M8 item 3, performance): a long absence settles in slices of at most N floors (the shell spreads them
// over frames), ending exactly where one settle ends; the map's return projection is computed once per saved state.
import { describe, expect, it } from 'vitest';
import { GUILD } from './content';
import { dispatch, newGuild, projectReturn, setParty, settle, settleSome } from './guild';
import type { GuildCombatPort, GuildState } from './types';

const T0 = 1_000_000, H = 3600_000;
let calls = 0;
const port: GuildCombatPort = { fight: (party, _f, seed) => { calls++; const lose = seed.length % 7 === 0; return { won: !lose, party: party.map(p => ({ id: p.id, hp: Math.max(0, p.hp - 3), energy: Math.min(100, p.energy + 10) })), log: [] }; } };
const away = (): GuildState => dispatch(setParty(newGuild(T0, 'slices'), ['r0', 'r1', 'r2', 'r3']), { kind: 'regional', id: 'mushroom_grotto' }, 'until_target', T0, { material: 'spore', count: 99 });
const noSeq = (g: GuildState) => ({ ...g, seq: 0 });
function sliced(g: GuildState, now: number, max: number) {
  let s = g, floors = 0, steps = 0, capped = false;
  for (;;) { const r = settleSome(s, now, port, max); expect(r.floors).toBeLessThanOrEqual(max); s = r.state; floors += r.floors; steps++; capped ||= r.capped; if (r.done) break; }
  return { s, floors, steps, capped };
}

describe('settleSome: a long absence in slices', () => {
  for (const [name, gone] of [['two hours', 2 * H], ['the 8-hour cap exactly', GUILD.awayCapHours * H], ['a day (capped)', 24 * H], ['a few floors', 3.5 * GUILD.floorMs]] as const) {
    it(`${name}: the same end state as one settle, at most N floors a slice`, () => {
      const g = away(), once = settle(g, T0 + gone, port), s = sliced(g, T0 + gone, 25);
      expect(noSeq(s.s)).toEqual(noSeq(once.state));
      expect(s.floors).toBe(once.floors);
      expect(s.capped).toBe(once.capped);
      if (once.floors > 25) expect(s.steps).toBeGreaterThan(1);
    });
  }
  it('with nothing to fight it is done at once; a rewind changes nothing', () => {
    const home = setParty(newGuild(T0, 'x'), ['r0', 'r1', 'r2', 'r3']);
    expect(settleSome(home, T0 + H, port, 10)).toMatchObject({ done: true, floors: 0 });
    const g = away();
    expect(settleSome(g, T0 - H, port, 10)).toMatchObject({ state: g, done: true, floors: 0 });
  });
  it('a slice never exceeds its floors, even with a large gap', () => {
    const win: GuildCombatPort = { fight: party => ({ won: true, party: party.map(p => ({ id: p.id, hp: p.hp, energy: p.energy })), log: [] }) };
    const r = settleSome(away(), T0 + 8 * H, win, 40);
    expect(r.floors).toBe(40); expect(r.done).toBe(false);
  });
});

describe('projectReturn is computed once per saved state', () => {
  it('the same state and port answer from the cache; a new state recomputes', () => {
    const g = away(), p2: GuildCombatPort = { fight: (...a) => port.fight(...a) };
    const first = projectReturn(g, p2); const c = calls;
    expect(projectReturn(g, p2)).toBe(first);
    expect(calls).toBe(c);
    const later = settle(g, T0 + GUILD.floorMs, p2).state;
    projectReturn(later, p2);
    expect(calls).toBeGreaterThan(c);
  });
});
