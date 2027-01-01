// H1 (M1, docs/99): the Defense shift's combat port over production simulateBattle, and the seeded shift sim.
// Run the sim table: SHIFT_SIM=1 npx vitest run src/shift/combat.test.ts (writes SHIFT_SIM_OUT, default shift-sim.md).
// @ts-ignore -- Node built-in (the sim writes its table)
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { choose, fight, newShift, pick, recruitMaxHp, resolve, roll } from './engine/shift';
import type { CrewMember, ShiftState } from './engine/types';
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
import { crewMaxHp, heroCombatants, mutationMods, shiftCombat, shiftCombatPort, SHIFT_COMBAT } from './combat';
import { MUTATION_RULES } from './engine/mutations';

const STARTER = ['goblin_grunt', 'slime_intern', 'imp_marketing'] as const;
const crewAt = (level: number): Omit<CrewMember, 'hp' | 'energy'>[] =>
  STARTER.map((kind, i) => ({ id: `c${i}`, kind, level, maxHp: crewMaxHp(kind, level) }));
const member = (kind: string, level: number, hpPct = 1): CrewMember => {
  const maxHp = crewMaxHp(kind, level);
  return { id: kind, kind, level, maxHp, hp: Math.round(maxHp * hpPct), energy: 0 };
};

describe('the combat port (production simulateBattle)', () => {
  const crew = STARTER.map(k => member(k, 1));
  const enemies = [{ kind: 'rogue', level: 1 }, { kind: 'ranger', level: 1 }];
  it('is deterministic for a seed and returns the battle\'s units and event stream', () => {
    const a = shiftCombat.fight(crew, enemies, 'seed-1', [], 0);
    const b = shiftCombat.fight(crew, enemies, 'seed-1', [], 0);
    expect(b).toEqual(a);
    expect(a.stage.units.length).toBe(crew.length + enemies.length);
    expect(a.stage.events.at(-1)!.kind).toBe('end');
    expect(a.stage.events.every(e => e.hp.length === a.stage.units.length)).toBe(true);
    expect(a.crew.map(c => c.id)).toEqual(crew.map(c => c.id));
  });
  it('carried HP goes in and comes back in the shift\'s own units', () => {
    const hurt = crew.map(c => ({ ...c, maxHp: 200, hp: 50 })); // a quarter of the shift maximum
    const out = shiftCombat.fight(hurt, enemies, 'seed-2', [], 0);
    for (const c of out.crew) expect(c.hp).toBeLessThanOrEqual(200);
    // A quarter of the shift HP went in as a quarter of production HP.
    const first = out.stage.units.findIndex(u => u.side === 'crew');
    const start = out.stage.events[0]!.hp[first]!;
    expect(start / out.stage.units[first]!.maxHp).toBeCloseTo(0.25, 1);
  });
  it('a member already down stays out of the fight and unchanged', () => {
    const down = [{ ...crew[0]!, hp: 0, down: true }, crew[1]!];
    const out = shiftCombat.fight(down, enemies, 'seed-3', [], 0);
    expect(out.stage.units.some(u => u.id === crew[0]!.id)).toBe(false);
    expect(out.crew[0]).toEqual({ id: crew[0]!.id, hp: 0, energy: 0 });
  });
  it('mutations map to production battle mods through MUTATION_RULES', () => {
    expect(mutationMods([])).toMatchObject({ lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0 });
    const all = mutationMods(['siphon', 'retaliate', 'livewire', 'thickhide', 'frenzy', 'regrow']);
    expect(all).toMatchObject({ lifesteal: MUTATION_RULES.siphon.value, thorns: MUTATION_RULES.retaliate.value, doubleStrike: MUTATION_RULES.frenzy.value, shieldStart: MUTATION_RULES.thickhide.value });
    expect(all).not.toHaveProperty('startEnergy'); // the adapter's own: production has no energy
  });
  it('stage contract: looks on units, energy after every event (0–100), mutation tags with the on-screen text', () => {
    const out = shiftCombat.fight(crew, enemies, 'seed-5', ['retaliate', 'livewire', 'thickhide'], 0);
    const st = out.stage;
    expect(st.winner).toBe(out.won ? 'crew' : 'enemy');
    expect(st.units.every(u => typeof u.look === 'string' && u.look.length > 0)).toBe(true);
    expect(st.events[0]!.kind).toBe('start');
    expect(st.events.at(-1)!.kind).toBe('end');
    expect(st.events.map(e => e.i)).toEqual(st.events.map((_, i) => i));
    for (const e of st.events) { expect(e.energy!.length).toBe(st.units.length); expect(e.energy!.every(x => x >= 0 && x <= 100)).toBe(true); }
    // The start-of-fight mutations are their own events right after the start.
    const startTags = st.events.slice(1, 3).map(e => e.mutation?.text);
    expect(startTags[0]).toMatch(/^Thick hide shield \d+$/);
    expect(startTags[1]).toBe(`Live wire +${MUTATION_RULES.livewire.value} energy`);
    expect(st.events[2]!.energy!.slice(0, crew.length).every(x => x === MUTATION_RULES.livewire.value)).toBe(true);
    const thorns = st.events.filter(e => e.kind === 'damage' && e.special === 'thorns');
    expect(thorns.every(e => e.mutation?.id === 'retaliate' && e.mutation.text === `Retaliate −${e.amount}`)).toBe(true);
    // The outcome's energy and HP are the stage's last ones.
    const last = st.events.at(-1)!;
    out.crew.forEach((c, i) => { const u = st.units.findIndex(x => x.id === crew[i]!.id); expect(c.energy).toBe(last.energy![u]); expect(c.hp).toBe(Math.round(last.hp[u]! / st.units[u]!.maxHp * crew[i]!.maxHp)); });
    expect(shiftCombatPort.fight).toBe(shiftCombat.fight);
  });
  it('siphon, frenzy and regrow tag their own events ("Siphon +9", "Frenzy ×2", "Regrow +7"), regrow heals before the end', () => {
    const hurt = crew.map(c => ({ ...c, hp: Math.round(c.maxHp * 0.6) }));
    const tags = new Set<string>();
    for (let k = 0; k < 20; k++) {
      const out = shiftCombat.fight(hurt, [{ kind: 'rogue', level: 1 }], `tag-${k}`, ['siphon', 'frenzy', 'regrow'], 0);
      for (const e of out.stage.events) if (e.mutation) {
        tags.add(e.mutation.id);
        if (e.mutation.id === 'siphon') expect(e.mutation.text).toBe(`Siphon +${e.amount}`);
        if (e.mutation.id === 'frenzy') expect(e.mutation.text).toBe('Frenzy ×2');
        if (e.mutation.id === 'regrow') { expect(e.mutation.text).toBe(`Regrow +${e.amount}`); expect(e.kind).toBe('heal'); }
      }
      const regrows = out.stage.events.findIndex(e => e.mutation?.id === 'regrow');
      if (regrows >= 0) expect(out.stage.events.slice(regrows).every(e => e.mutation?.id === 'regrow' || e.kind === 'end')).toBe(true);
    }
    expect([...tags].sort()).toEqual(['frenzy', 'regrow', 'siphon']);
  });
  it('trap charges put statuses on every hero; a boss is stronger', () => {
    const h = heroCombatants([{ kind: 'knight', level: 3 }, { kind: 'knight', level: 3, boss: true }], 2);
    expect(h.every(u => u.statuses?.length === 2)).toBe(true);
    expect(h[1]!.stats.hp).toBeGreaterThan(h[0]!.stats.hp);
    expect(heroCombatants([{ kind: 'mage', level: 1 }], 0)[0]!.statuses).toBeUndefined();
  });
  it('regrow heals survivors after the fight; energy grows with actions taken', () => {
    const plain = shiftCombat.fight(crew, enemies, 'seed-4', [], 0);
    const grown = shiftCombat.fight(crew, enemies, 'seed-4', ['regrow'], 0);
    for (let i = 0; i < crew.length; i++) if (plain.crew[i]!.hp > 0) expect(grown.crew[i]!.hp).toBeGreaterThanOrEqual(plain.crew[i]!.hp);
    expect(plain.crew.some(c => c.energy > 0)).toBe(true);
  });
  it('one HP scale: a camp recruit\'s max HP is production HP, fixed on the offer, and pick uses it', () => {
    // a2 is a camp on the upper branch (roll 5: fork after 2, branch A lands a3; roll 4 lands a2).
    let s = newShift({ boardId: 'hollows', crew: crewAt(3), seed: 'camp' });
    s = choose(roll(s, 4), 0);
    expect(s.phase.t === 'landed' && s.phase.at).toBe('a2');
    const withHp = resolve(s, { maxHpOf: crewMaxHp });
    if (withHp.phase.t !== 'offer' || withHp.phase.offer.kind !== 'camp') throw new Error('no camp offer');
    const offer = withHp.phase.offer;
    expect(offer.recruitLevel).toBe(3);
    expect(offer.recruitMaxHp).toBe(crewMaxHp(offer.recruit, 3));
    const joined = pick(withHp, offer.options.indexOf('recruit'));
    const temp = joined.crew.find(c => c.temp)!;
    expect(temp.maxHp).toBe(offer.recruitMaxHp);
    expect(temp.hp).toBe(temp.maxHp);
    // Without the function (a test, an old caller), the old rule stands.
    const plain = resolve(s);
    if (plain.phase.t !== 'offer' || plain.phase.offer.kind !== 'camp') throw new Error('no camp offer');
    expect(plain.phase.offer.recruitMaxHp).toBe(recruitMaxHp(3));
  });
  it('plugs into the shift engine: a battle phase resolves through the port', () => {
    let s = newShift({ boardId: 'hollows', crew: crewAt(1), seed: 'plug' });
    for (let i = 0; i < 400 && s.phase.t !== 'battle' && s.phase.t !== 'report'; i++) s = step(s, i);
    expect(s.phase.t).toBe('battle');
    const after = fight(s, shiftCombat);
    expect(after.phase.t).not.toBe('battle');
  });
});

/** One Auto step: roll, forks alternate, the first offer option, fights through the port. */
function step(s: ShiftState, i: number): ShiftState {
  switch (s.phase.t) {
    case 'ready': return roll(s);
    case 'fork': return choose(s, s.rolls % 2);
    case 'landed': return resolve(s, { maxHpOf: crewMaxHp });
    case 'offer': return pick(s, 0);
    case 'battle': return fight(s, shiftCombat);
    default: return s;
  }
  void i;
}
/** A full Auto shift: the laps whose invasion was won (0–5) and whether the shift was cleared. */
export function playShift(seed: string, level: number): { lapsWon: number; cleared: boolean; raids: number; raidsWon: number; raidWipe: boolean } {
  let s = newShift({ boardId: 'hollows', crew: crewAt(level), seed });
  let raids = 0, raidsWon = 0, raidWipe = false;
  for (let i = 0; i < 5000 && s.phase.t !== 'report'; i++) {
    const before = s;
    s = step(s, i);
    if (before.phase.t === 'battle' && before.phase.kind === 'raid') {
      raids++;
      if (s.log.at(-1)?.startsWith('Raid repelled')) raidsWon++;
      if (s.phase.t === 'report') raidWipe = true; // a lost raid that leaves nobody standing ends the shift
    }
  }
  return { lapsWon: s.lap, cleared: s.phase.t === 'report' && s.phase.won, raids, raidsWon, raidWipe };
}

describe.runIf(env.SHIFT_SIM === '1')('the shift sim: a starter crew plays full Auto shifts (100 seeds)', () => {
  it('reports the win rate per lap by crew level', () => {
    const SEEDS = 100, LEVELS = [1, 2, 3, 5];
    const lines = ['| crew level | lap 1 | lap 2 | lap 3 | lap 4 | lap 5 (clear) | raids won | shifts ended in a raid |', '|---|---|---|---|---|---|---|---|'];
    for (const level of LEVELS) {
      const runs = Array.from({ length: SEEDS }, (_, k) => playShift(`sim-${k}`, level));
      // Lap k's win rate among shifts that reached its invasion (the gate fell earlier otherwise).
      const cells = [1, 2, 3, 4, 5].map(k => {
        const reached = runs.filter(r => r.lapsWon >= k - 1).length, won = runs.filter(r => r.lapsWon >= k).length;
        return `${reached ? Math.round((100 * won) / reached) : 0}% (${won}/${reached})`;
      });
      const raids = runs.reduce((t, r) => t + r.raids, 0), won = runs.reduce((t, r) => t + r.raidsWon, 0);
      lines.push(`| ${level} | ${cells.join(' | ')} | ${raids ? Math.round((100 * won) / raids) : 0}% of ${raids} | ${runs.filter(r => r.raidWipe).length} |`);
    }
    const table = lines.join('\n');
    writeFileSync(env.SHIFT_SIM_OUT ?? 'shift-sim.md', `${table}\n`);
    expect(table).toContain('| 1 |');
  }, 600_000);
});
