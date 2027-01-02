// H1 fh-h1-019 (M4): the Guild's combat port over production simulateBattle: the party is the crew side, monsters the
// enemy side; presets set the stance; tactics rules fire between stretches of the production battle (one evaluator).
import { describe, expect, it } from 'vitest';
import { ENDLESS, GUILD, ROUTES } from './engine/content';
import { dispatch, newGuild, settle, setParty } from './engine/guild';
import type { Fighter, Rule } from './engine/types';
import { GUILD_COMBAT, guildCombat, guildCombatPort, heroMaxHp } from './combat';

const rules = (r: Rule[]) => r;
const member = (id: string, classId: string, role: Fighter['role'], level: number, rs: Rule[], hpPct = 1): Fighter => {
  const maxHp = heroMaxHp(classId, level);
  return { id, classId, role, level, maxHp, stance: 'balanced', rules: rs, hp: Math.round(maxHp * hpPct), energy: 0 };
};
const ATTACK: Rule = { when: { t: 'always' }, target: 'frontEnemy', action: 'attack' };
const party = (support: Rule[] = [ATTACK], hp = 1) => [
  member('k', 'knight', 'tank', 3, [ATTACK]), member('r', 'rogue', 'bruiser', 3, [ATTACK]),
  member('m', 'mage', 'caster', 3, [ATTACK]), member('c', 'cleric', 'support', 3, support, hp),
];

describe('the Guild combat port', () => {
  it('is deterministic; the party is the crew side with art; HP stays on the production scale', () => {
    const foes = ENDLESS.foes(3);
    const a = guildCombat.fight(party(), foes, 's1'), b = guildCombat.fight(party(), foes, 's1');
    expect(b).toEqual(a);
    expect(a.stage.units.filter(u => u.side === 'crew')).toHaveLength(4);
    expect(a.stage.units.every(u => !!u.look)).toBe(true);
    expect(a.party.every((p, i) => p.hp <= party()[i]!.maxHp)).toBe(true);
    expect(guildCombatPort.fight).toBe(guildCombat.fight);
  });
  it('a rule action fires between stretches, tagged with its rule; energy pays for it and the cooldown holds it back', () => {
    const heal = rules([{ when: { t: 'allyHpBelow', pct: 90 }, target: 'lowestAlly', action: 'greater_heal' }, ATTACK]);
    const p = party(heal).map(m => ({ ...m, energy: 100, hp: Math.round(m.maxHp * 0.5) }));
    const f = guildCombat.fight(p, ENDLESS.foes(5), 'heal');
    const acts = f.stage.events.filter(e => e.tactic && e.kind !== 'action');
    expect(acts.length).toBeGreaterThan(0);
    expect(acts.find(e => e.kind === 'heal')).toMatchObject({ actor: 'c', kind: 'heal', tactic: { index: 1, action: 'heal' } });
    expect(f.stage.events.filter(e => e.kind === 'start')).toHaveLength(1);
    expect(f.stage.events.filter(e => e.kind === 'end')).toHaveLength(1);
    expect(f.stage.events.map(e => e.i)).toEqual(f.stage.events.map((_, i) => i));
    const k = f.stage.events.indexOf(acts.find(e => e.kind === 'heal')!), ci = f.stage.units.findIndex(u => u.id === 'c');
    expect(f.stage.events[k]!.energy![ci]).toBe(100 - 30); // Greater Heal costs 30
  });
  it('revive brings a fallen ally back at GUILD_COMBAT.revivePct; without the rule the ally stays down', () => {
    const rev = rules([{ when: { t: 'allyDown' }, target: 'downAlly', action: 'revive' }, ATTACK]);
    const down = (rs: Rule[]) => party(rs).map(m => (m.id === 'r' ? { ...m, hp: 0 } : m.id === 'c' ? { ...m, energy: 100 } : m));
    const f = guildCombat.fight(down(rev), ENDLESS.foes(4), 'rev');
    const ev = f.stage.events.find(e => e.tactic?.action === 'revive' && e.kind === 'heal');
    expect(ev?.target).toBe('r');
    expect(ev?.amount).toBe(Math.round(heroMaxHp('rogue', 3) * GUILD_COMBAT.revivePct));
    const g = guildCombat.fight(down([ATTACK]), ENDLESS.foes(4), 'rev');
    expect(g.stage.events.some(e => e.tactic && e.kind !== 'action')).toBe(false);
  });
  it('S5\'s contract: crew units in stage order (front0, back0, front1, back1); every hero action carries its rule in S2\'s ids', () => {
    const heal = rules([{ when: { t: 'allyHpBelow', pct: 90 }, target: 'lowestAlly', action: 'greater_heal' }, ATTACK]);
    const p = party(heal).map(m => ({ ...m, energy: 100, hp: Math.round(m.maxHp * 0.5) })); // engine order: k, r (front), m, c (back)
    const f = guildCombat.fight(p, ENDLESS.foes(5), 'tags');
    expect(f.stage.units.filter(u => u.side === 'crew').map(u => u.id)).toEqual(['k', 'm', 'r', 'c']);
    const heroActs = f.stage.events.filter(e => e.kind === 'action' && ['k', 'r', 'm', 'c'].includes(e.actor ?? ''));
    expect(heroActs.length).toBeGreaterThan(0);
    expect(heroActs.every(e => e.tactic && e.tactic.action === 'attack' && e.tactic.target === 'foe_any')).toBe(true);
    expect(heroActs.filter(e => e.actor === 'k').every(e => e.tactic!.index === 1)).toBe(true); // rule 1 of [attack]
    const ability = f.stage.events.find(e => e.tactic?.action === 'heal')!;
    expect(ability.tactic).toEqual({ index: 1, action: 'heal', target: 'ally_low' });
    expect(guildCombat.fight(party([]), ENDLESS.foes(2), 'none').stage.events.filter(e => e.kind === 'action' && e.actor === 'c').every(e => e.tactic?.index === 0)).toBe(true);
  });
  it('the report note names a decision that mattered', () => {
    const heal = rules([{ when: { t: 'allyHpBelow', pct: 90 }, target: 'lowestAlly', action: 'greater_heal' }, ATTACK]);
    const f = guildCombat.fight(party(heal).map(m => ({ ...m, energy: 100, hp: Math.round(m.maxHp * 0.5) })), ENDLESS.foes(5), 'note');
    expect(f.note).toMatch(/Greater Heal|Healed/);
  });
  it('a real sortie runs on it: the starting party clears the first floors of the grotto', () => {
    let g = setParty(newGuild(0), ['r0', 'r1', 'r2', 'r3']);
    g = dispatch(g, { kind: 'regional', id: 'mushroom_grotto' }, 'once', 0, undefined, { maxHpOf: heroMaxHp });
    g = settle(g, GUILD.floorMs * ROUTES.mushroom_grotto!.floors, guildCombatPort).state;
    expect(g.lastReport?.floorsCleared ?? g.sortie!.floorsCleared).toBeGreaterThanOrEqual(3);
  });
});
