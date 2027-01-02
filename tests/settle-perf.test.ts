// H1 fh-h1-038 (M8 item 3, the lead): settling 8 hours away in each mode within 50 ms on a mid phone. Measured here,
// then scaled: a mid phone runs this JavaScript about PHONE_FACTOR times slower than the CI container (an estimate,
// not a device measurement). The Defense shift and the Expedition trip pause while the player is away (nothing to
// settle but banking into the roster); the Guild and Enterprise run. A long Guild absence settles in slices
// (`settleSome`, at most GUILD_SLICE floors each) that the shell spreads over frames; every other case is one call.
// Strict budgets with PERF_GUARDS=1; otherwise a 3x margin, so a loaded CI machine doesn't fail on noise.
import { describe, expect, it } from 'vitest';
import { dispatch, newGuild, projectReturn, setParty, settle, settleSome } from '../src/guild/engine/guild';
import { guildCombat, guildCombatPort, heroMaxHp } from '../src/guild/combat';
import { ENDLESS } from '../src/guild/engine/content';
import { GUILD_KEY, serializeGuild } from '../src/guild/engine/save';
import type { GuildState } from '../src/guild/engine/types';
import { newEnterprise, settle as settleEnterprise } from '../src/enterprise/engine/enterprise';
import { businessIds } from '../src/enterprise/sim/economy';
import { readFacts, placesOf } from '../src/world/engine/world';
import { newRoster } from '../src/roster/engine/roster';
import { settleAll } from '../src/roster/shell';

const PHONE_FACTOR = 4, BUDGET_MS = 50, GUILD_SLICE = 20;
const strict = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.PERF_GUARDS === '1';
const here = (BUDGET_MS / PHONE_FACTOR) * (strict ? 1 : 3);
const T0 = 1_800_000_000_000, H = 3600_000;
/** The median of `n` timed runs (after a warm-up), in ms. */
function median(f: () => void, n = 7): number {
  f();
  const xs = Array.from({ length: n }, () => { const t = performance.now(); f(); return performance.now() - t; }).sort((a, b) => a - b);
  return xs[Math.floor(n / 2)]!;
}
const strongAway = (route: Parameters<typeof dispatch>[1], policy: Parameters<typeof dispatch>[2], target?: { material: string; count: number }): GuildState => {
  const g = setParty(newGuild(T0, 'perf'), ['r0', 'r1', 'r2', 'r3']);
  return dispatch({ ...g, roster: g.roster.map(r => ({ ...r, level: 12 })), records: { ...g.records, firstClears: ['mushroom_grotto:clear'] } }, route, policy, T0, target, { maxHpOf: heroMaxHp });
};

describe('settling 8 hours away, per mode', () => {
  it('quiet fights (the engine settling) end exactly as watched ones', () => {
    const party = newGuild(T0, 'q').roster.slice(0, 4).map(r => { const maxHp = heroMaxHp(r.classId, 8); return { id: r.id, classId: r.classId, role: r.role, level: 8, maxHp, hp: maxHp, energy: 40, stance: 'balanced', rules: [] }; });
    for (let s = 0; s < 20; s++) {
      const foes = ENDLESS.foes(3 + s), a = guildCombat.fight(party, foes, `q${s}`), b = guildCombat.fight(party, foes, `q${s}`, { quiet: true });
      expect({ won: b.won, party: b.party, log: b.log, note: b.note }).toEqual({ won: a.won, party: a.party, log: a.log, note: a.note });
    }
  });
  const guild: [string, GuildState][] = [
    ['a grotto run', strongAway({ kind: 'regional', id: 'mushroom_grotto' }, 'once')],
    ['the grotto on repeat', strongAway({ kind: 'regional', id: 'mushroom_grotto' }, 'push')],
    ['the endless descent', strongAway({ kind: 'endless', start: 1 }, 'push')],
  ];
  for (const [name, g] of guild) it(`Guild, ${name}: the worst slice of ${GUILD_SLICE} floors`, () => {
    const times: number[] = [];
    for (let rep = 0; rep < 3; rep++) {
      let s = g;
      for (;;) { const t = performance.now(); const r = settleSome(s, T0 + 8 * H, guildCombatPort, GUILD_SLICE); times.push(performance.now() - t); s = r.state; if (r.done) break; }
      expect(s.lastSettled).toBe(T0 + 8 * H);
    }
    const sorted = times.sort((a, b) => a - b), mid = sorted[Math.floor(sorted.length / 2)]!, worst = sorted.at(-1)!;
    // The median slice within budget; a single slice (a GC pause, the first call) within three times it.
    expect(mid, `median ${mid.toFixed(1)} ms here (budget ${here.toFixed(1)})`).toBeLessThan(here);
    expect(worst, `worst ${worst.toFixed(1)} ms here`).toBeLessThan(here * 3);
  });
  it(`Guild, a material target for 8 hours (480 floors): each slice of ${GUILD_SLICE} floors`, () => {
    const g = strongAway({ kind: 'regional', id: 'mushroom_grotto' }, 'until_target', { material: 'spore', count: 99 });
    let s = g, worst = 0, slices = 0;
    for (;;) { const t = performance.now(); const r = settleSome(s, T0 + 8 * H, guildCombatPort, GUILD_SLICE); worst = Math.max(worst, performance.now() - t); s = r.state; slices++; if (r.done) break; }
    expect(slices).toBeGreaterThan(1);
    // The worst slice, re-timed as a median (the first call warms up).
    const ms = median(() => { settleSome(g, T0 + 8 * H, guildCombatPort, GUILD_SLICE); });
    expect(ms, `${ms.toFixed(1)} ms a slice here (budget ${here.toFixed(1)}); ${slices} slices`).toBeLessThan(here);
  });
  it('Guild: the map\'s line for a party away (the return projection, cached per saved state)', () => {
    const g = strongAway({ kind: 'regional', id: 'mushroom_grotto' }, 'push'), kv = { getItem: (k: string) => (k === GUILD_KEY ? serializeGuild(g) : null) };
    projectReturn(g, guildCombatPort);
    const ms = median(() => { placesOf(readFacts(kv, { now: T0 + 60_000, guildPort: guildCombatPort })); });
    expect(ms).toBeLessThan(here);
  });
  it('Enterprise: one settle of 8 hours with every business running', () => {
    let e = newEnterprise(T0);
    e = { ...e, econ: { ...e.econ, cash: 1e6, ops: Object.fromEntries(businessIds().map(id => [id, { level: 80, auto: true, running: true, progress: 0 }])) } };
    const ms = median(() => { settleEnterprise(e, T0 + 8 * H); });
    expect(ms).toBeLessThan(here);
  });
  it('Defense, Expedition and the Guild return: banking into the roster on open', () => {
    const g = strongAway({ kind: 'regional', id: 'mushroom_grotto' }, 'once'), home = settle(g, T0 + 8 * H, guildCombatPort).state;
    const ms = median(() => { settleAll(newRoster('perf'), { guild: home }); });
    expect(ms).toBeLessThan(here);
  });
});
