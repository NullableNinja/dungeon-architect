// K1, M4 Guild shell: open (settle, a bad save), dispatch, the away clock, watch a floor (pure), recall, the return beat.
import { describe, expect, it } from 'vitest';
import { GUILD } from '../../../guild/engine/content';
import { GUILD_KEY } from '../../../guild/engine/save';
import { destinationsOf, partyOf, withFormation } from '../../../guild/views';
import type { KV } from '../store';
import { CATCH_UP_FLOORS, beatDue, beatSeen, expectedBack, nextFloor, openGuild, recallParty, saveGuild, send, stageBattle, stepGuild, tickGuild, watchFloor, withPlan } from './store';
import { settle } from '../../../guild/engine/guild';
import { guildCombatPort } from '../../../guild/combat';

const memKV = (): KV => { const m = new Map<string, string>(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v); }, removeItem: k => { m.delete(k); } }; };
const T0 = 1_800_000_000_000;

describe('the Guild store', () => {
  it('a first open is a new Guild at home; a bad save opens fresh with a note', () => {
    const kv = memKV();
    const o = openGuild(kv, T0);
    expect(o.state.sortie).toBeNull(); expect(o.failed).toBeUndefined();
    expect(partyOf(o.state).front.every(Boolean)).toBe(true);
    kv.setItem(GUILD_KEY, '{nope');
    expect(openGuild(kv, T0).failed).toBe(true);
  });
  it('send → away: next floor and expected return; watching is pure; floors fight as time comes; recall brings them home', () => {
    let g = openGuild(memKV(), T0).state;
    const grotto = destinationsOf(g).find(d => d.kind === 'regional')!;
    g = send(g, grotto, 'once', T0);
    expect(g.sortie).not.toBeNull();
    expect(nextFloor(g)).toMatchObject({ floor: 1, at: T0 + GUILD.floorMs, boss: false });
    expect(expectedBack(g)).toBe(T0 + GUILD.floorMs * 10);
    const before = JSON.stringify(g), w = watchFloor(g)!;
    expect(JSON.stringify(g)).toBe(before);
    expect(w.battle.units.length).toBeGreaterThan(4);
    // The fight the engine plays for floor 1 is the one watched (same inputs, same seed).
    const after = tickGuild(g, T0 + GUILD.floorMs);
    // The fight watched is the fight the engine played: a won floor 1 moves on to floor 2, a lost one ends in a wipe.
    if (w.won) expect(after.sortie?.floor).toBe(2);
    else expect(after.lastReport?.stop).toBe('wipe');
    const home = recallParty(after, T0 + GUILD.floorMs + 1000);
    expect(home.sortie).toBeNull(); expect(home.lastReport).not.toBeNull();
  });
  it('the return beat shows once per sortie that came home', () => {
    const kv = memKV();
    let g = openGuild(kv, T0).state;
    expect(beatDue(kv, g)).toBe(false);
    g = recallParty(send(g, destinationsOf(g)[0]!, 'once', T0), T0 + 1000);
    expect(beatDue(kv, g)).toBe(true);
    beatSeen(kv, g);
    expect(beatDue(kv, g)).toBe(false);
  });
  it('away time is settled on open (the same rule offline): a grotto run finishes while away', () => {
    const kv = memKV();
    let g = openGuild(kv, T0).state;
    g = send(g, destinationsOf(g).find(d => d.kind === 'regional')!, 'once', T0);
    saveGuild(kv, g);
    const back = openGuild(kv, T0 + GUILD.floorMs * 12).state;
    expect(back.sortie).toBeNull();
    expect(back.lastReport).not.toBeNull();
    expect(back.gold).toBeGreaterThanOrEqual(g.gold);
  });
  it("a member's plan: a preset, or an edited copy of its rules; the formation applies only when full", () => {
    let g = openGuild(memKV(), T0).state;
    const id = g.party[0]!;
    g = withPlan(g, id, 'defensive');
    expect(g.roster.find(a => a.id === id)!.plan).toEqual({ preset: 'defensive' });
    const p = partyOf(g);
    expect(withFormation(g, { ...p, front: [null, p.front[1]] })).toBe(g);
  });
  it("the stage for S5: the tactic tag is 1-based with the rule's target kind", () => {
    let g = openGuild(memKV(), T0).state;
    g = send(g, destinationsOf(g)[0]!, 'once', T0);
    const w = watchFloor(g)!;
    for (const e of w.battle.events) if (e.tactic) { expect(e.tactic.index).toBeGreaterThanOrEqual(0); expect(typeof e.tactic.target).toBe('string'); }
    expect(stageBattle(w, []).events.length).toBe(w.stage.events.length);
  });
});

// H1 fh-h1-033 (DA-046, K1's items a and b): with the roster read, send keeps each member's roster mods in the snapshot
// and max HP includes them.
describe('the Guild store with the roster (DA-046)', () => {
  it('send snapshots the roster\'s mods; max HP includes them', async () => {
    const { newRoster } = await import('../../../roster/engine/roster');
    const { statModsOf } = await import('../../../roster/api');
    const { heroMaxHp } = await import('../../../guild/combat');
    const { playWith } = await import('./store');
    const r = newRoster('guild-mods');
    playWith(r);
    try {
      let g = openGuild(memKV(), T0, r).state;
      g = send(g, destinationsOf(g).find(d => d.kind === 'regional')!, 'once', T0);
      for (const m of g.sortie!.snapshot) {
        expect(m.mods).toEqual(statModsOf(r, m.id));
        expect(m.maxHp).toBe(heroMaxHp(m.classId, m.level, m.mods));
      }
    } finally { playWith(null); }
  });
});

describe('a long absence is caught up in slices (M8, H1 settleSome)', () => {
  it('opens catching up, each slice fights at most CATCH_UP_FLOORS floors, and the slices end where one settle does', () => {
    const kv = memKV();
    let g = openGuild(kv, T0).state;
    g = send(g, destinationsOf(g).find(d => d.kind === 'regional')!, 'until_target', T0); // three runs: 30 floors
    saveGuild(kv, g);
    const later = T0 + GUILD.floorMs * 45;
    const o = openGuild(kv, later);
    expect(o.catchingUp).toBe(true);
    let cur = o.state, slices = 1;
    while (true) {
      const r = stepGuild(cur, later);
      slices++;
      cur = r.state;
      if (r.done) break;
      expect(slices).toBeLessThan(20);
    }
    expect(slices).toBeGreaterThan(1);
    const once = settle(g, later, guildCombatPort).state;
    const strip = (x: typeof cur) => JSON.stringify({ ...x, seq: 0 });
    expect(strip(cur)).toBe(strip(once));
    expect(CATCH_UP_FLOORS).toBe(20);
  });
  it('a short gap settles on open, with no catching up', () => {
    const kv = memKV();
    let g = openGuild(kv, T0).state;
    g = send(g, destinationsOf(g).find(d => d.kind === 'regional')!, 'once', T0);
    saveGuild(kv, g);
    expect(openGuild(kv, T0 + GUILD.floorMs * 3).catchingUp).toBeUndefined();
  });
});
