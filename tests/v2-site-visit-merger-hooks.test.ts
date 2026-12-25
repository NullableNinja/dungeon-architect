// CA rest (docs/58 §5.5, §6.3): the Merger hooks and the Chaperone without the run-skill echo, on the battle engine.
// Every hook is an optional field that is inert when absent (tests/v2-battle-replay.test.ts replays the 600-battle
// corpus); the Site Visit plays them under build rules 3, and fights saved under rules 1–2 replay as they were played.
import { describe, expect, it } from 'vitest';
import { simulateBattle, type BattleMods, type Combatant, type SkillMod } from '../src/v04/engine/battle';
import { CLASSES, MONSTERS } from '../src/v04/engine/data';
import type { ClassId, MonsterId, Stats } from '../src/v04/engine/types';
import { BUILD_RULES, agentStats } from '../src/v04/engine/siteVisitCore';
import { MERGERS } from '../src/v04/engine/siteVisitData';
import { chaperoneCombatant } from '../src/v04/engine/siteVisit';

const NO_MODS: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: 0 };
function unit(side: 'crew' | 'enemy', kind: MonsterId | ClassId, slot: number, overrides: Partial<Stats> = {}, extra: Partial<Combatant> = {}): Combatant {
  const spec = side === 'crew' ? MONSTERS[kind as MonsterId] : CLASSES[kind as ClassId];
  const stats = { ...spec.base, ...overrides };
  return { id: `${side}:${slot}`, side, name: `${kind} ${slot}`, kind, slot, role: spec.role, attack: spec.attack, special: spec.special,
    taunt: spec.taunt, targetsBack: 'targetsBack' in spec ? spec.targetsBack : undefined, stats, hp: stats.hp, boss: false, ...extra };
}
const tank = (slot: number, o: Partial<Stats> = {}) => unit('enemy', 'knight', slot, { hp: 40_000, atk: 5, dodge: 0, ...o });
const me = (o: Partial<Stats> = {}) => unit('crew', 'goblin_grunt', 0, { hp: 50_000, atk: 60, mag: 60, crit: 0, dodge: 0, ...o });
const fight = (crew: Combatant[], enemies: Combatant[], mods: Partial<BattleMods>, seed = 'hooks') => simulateBattle({ crew, enemies, seed, mods: { ...NO_MODS, ...mods } });
const skills = (...k: SkillMod[]) => ({ skills: k });

describe('the Merger hooks (rules 3)', () => {
  it('Burnout: the Burn stacks, up to twice one Inferno\u2019s', () => {
    const burns = (stack?: number) => fight([me()], [tank(0)], skills({ id: 'fireball', level: 5, every: 1, ...(stack ? { burnStacks: stack } : {}) })).events
      .filter(e => e.kind === 'damage' && e.special === 'burn').map(e => e.amount!);
    const plain = burns(), stacked = burns(2);
    expect(Math.max(...stacked)).toBeGreaterThan(Math.max(...plain) * 1.5);
    expect(Math.max(...stacked)).toBeLessThanOrEqual(Math.max(...plain) * 2 + 2);
  });
  it('Cold Shoulder: a Frozen foe takes 30% more from every hit', () => {
    const hits = (pct?: number) => fight([me()], [tank(0)], { ...skills({ id: 'ice_shard', level: 5, every: 1 }), ...(pct ? { frozenTakenPct: pct } : {}) }).events
      .filter(e => e.kind === 'damage' && e.actor === 'crew:0' && e.special === undefined).map(e => e.amount!);
    expect(Math.max(...hits(30))).toBeGreaterThan(Math.max(...hits()) * 1.2);
  });
  it('Static Office: thorns also Shock the attacker', () => {
    const shocks = (on: boolean) => fight([me()], [unit('enemy', 'barbarian', 0, { hp: 40_000, dodge: 0 })], { thorns: 20, ...(on ? { thornsShock: true } : {}) }).events
      .filter(e => e.kind === 'status' && e.special === 'shock' && e.target === 'enemy:0').length;
    expect(shocks(false)).toBe(0);
    expect(shocks(true)).toBeGreaterThan(0);
  });
  it('Toxic Positivity: each poison tick on a foe heals the poisoner 3% of max HP', () => {
    const res = fight([me({ hp: 50_000 })], [tank(0, { atk: 400 })], { ...skills({ id: 'poison_cloud', level: 5, every: 1 }), poisonLeechPct: 3 });
    const heals = res.events.filter(e => e.kind === 'heal' && e.special === 'toxic_positivity');
    expect(heals.length).toBeGreaterThan(0);
    for (const h of heals) expect(h.amount!).toBeLessThanOrEqual(1500);
    expect(fight([me({ hp: 50_000 })], [tank(0, { atk: 400 })], skills({ id: 'poison_cloud', level: 5, every: 1 })).events.some(e => e.special === 'toxic_positivity')).toBe(false);
  });
  it('Paper Trail: every crit adds a Bleed stack', () => {
    const bleeds = (pct?: number) => fight([me({ crit: 100 })], [tank(0)], pct ? { critBleedPct: pct } : {}).events
      .filter(e => e.kind === 'status' && e.special === 'bleed' && e.target === 'enemy:0').length;
    expect(bleeds()).toBe(0);
    expect(bleeds(8)).toBeGreaterThan(3);
  });
  it('Policy Update: the memo goes to every foe; Restructuring: the meteor always crits', () => {
    const memo = (all: boolean) => new Set(fight([me()], [tank(0), tank(1), tank(2)], skills({ id: 'arcane_memo', level: 5, every: 1, ...(all ? { all } : {}) })).events
      .filter(e => e.kind === 'damage' && e.special === 'arcane_memo').map(e => e.target)).size;
    expect(memo(false)).toBe(1);
    expect(memo(true)).toBe(3);
    const meteors = fight([me({ crit: 0 })], [tank(0), tank(1)], skills({ id: 'meteor', level: 5, every: 1, crit: true })).events.filter(e => e.kind === 'damage' && e.special === 'meteor');
    expect(meteors.length).toBeGreaterThan(0);
    expect(meteors.every(e => e.crit)).toBe(true);
  });
  it('the build: rules 3 plays each Merger\u2019s hooks and drops its P7 stand-in lines; rules 2 keeps P7\u2019s build', () => {
    expect(BUILD_RULES).toBe(3);
    const view = (owned: Record<string, number>, rules?: number) => agentStats({ agent: { card: 'c', cls: 'mage', name: 'A', look: 'x' }, level: 10, revive: false, seniority: 0, owned, ...(rules ? { rules } : {}) });
    for (const m of MERGERS) expect(m.merger!.hooks, m.id).toBeTruthy();
    expect(view({ cold_shoulder: 1 }).mods.frozenTakenPct).toBe(30);
    expect(view({ cold_shoulder: 1 }, 2).mods.frozenTakenPct).toBeUndefined();
    expect(view({ cold_shoulder: 1 }, 2).stats.def).toBeGreaterThan(view({ cold_shoulder: 1 }).stats.def); // P7's +10% stand-in, rules 2 only
    expect(view({ static_office: 1 }).mods.thornsShock).toBe(true);
    expect(view({ static_office: 1 }).mods.thorns).toBe(0);
    expect(view({ static_office: 1 }, 2).mods.thorns).toBe(15);
    expect(view({ toxic_positivity: 1 }).mods.poisonLeechPct).toBe(3);
    expect(view({ paper_trail: 1 }).mods.critBleedPct).toBe(8);
    expect(view({ policy_update: 1 }).mods.skills).toEqual([{ id: 'arcane_memo', all: true, level: 5 }]);
    expect(view({ restructuring: 1 }).mods.skills).toEqual([{ id: 'meteor', crit: true, level: 5 }]);
    expect(view({ star_performer: 1 }).mods.skills).toEqual([{ id: 'throwing_stars', level: 5 }, { id: 'throwing_stars', level: 5 }]);
  });
});

describe('the Chaperone fires no run skills (rules 3; the P8 echo finding)', () => {
  it('under rules 3 only the agent fires the build\u2019s skills; a rules-2 fight keeps the echo, so it replays', () => {
    const agent = me();
    const chap = (rules: number) => chaperoneCombatant({ type: 'goblin_grunt', level: 1, skill: 'trip' } as never, agent, rules);
    const fired = (rules: number) => fight([agent, chap(rules)], [tank(0)], skills({ id: 'ice_shard', level: 5, every: 1 }), 'echo').events
      .filter(e => e.actor === 'k' && e.kind === 'damage' && e.special === 'ice_shard').length; // its own special (gaze) may freeze; this counts the build's skill
    expect(chap(3).noSkills).toBe(true);
    expect(chap(2).noSkills).toBeUndefined();
    expect(fired(2)).toBeGreaterThan(0);
    expect(fired(3)).toBe(0);
  });
});
