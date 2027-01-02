// H1 fh-h1-019 (M4, DA register §7.5; GAMEPLAY "Adventurer's Guild"): the tactics evaluator, one for preview, live and offline.
import { describe, expect, it } from 'vitest';
import { PRESETS } from './content';
import { evaluate, explain, type TacticsContext } from './tactics';
import type { Rule } from './types';

const CLERIC: Rule[] = [
  { when: { t: 'allyDown' }, target: 'downAlly', action: 'revive' },
  { when: { t: 'allyHpBelow', pct: 30 }, target: 'lowestAlly', action: 'greater_heal' },
  { when: { t: 'alliesBelow', count: 2, pct: 60 }, target: 'party', action: 'group_heal' },
  { when: { t: 'allyHasStatus', status: 'ink_blot' }, target: 'statusAlly', action: 'cleanse' },
  { when: { t: 'bossPresent', lacking: 'blessed' }, target: 'party', action: 'blessing' },
  { when: { t: 'always' }, target: 'frontEnemy', action: 'attack' },
];
const ctx = (over: Partial<TacticsContext> = {}): TacticsContext => ({
  self: 'cleric', energy: 100, cooldowns: {},
  allies: [
    { id: 'knight', hpPct: 80, down: false, statuses: [] },
    { id: 'rogue', hpPct: 0, down: true, statuses: [] },
    { id: 'mage', hpPct: 22, down: false, statuses: ['ink_blot'] },
    { id: 'cleric', hpPct: 90, down: false, statuses: [] },
  ],
  enemies: [{ id: 'e0', hpPct: 100, boss: true, statuses: [] }], partyStatuses: [], ...over,
});

describe('the tactics evaluator', () => {
  it('the design\'s cleric: Revive cooling down, so it heals the ally at 22%; with Revive ready, rule 1 wins', () => {
    const cooling = evaluate(CLERIC, ctx({ cooldowns: { revive: 1 } }));
    expect(cooling).toMatchObject({ rule: 1, action: 'greater_heal', target: 'mage' });
    expect(explain(CLERIC, ctx({ cooldowns: { revive: 1 } }), cooling)).toBe('Revive unavailable for one more turn. Healed the wounded ally at 22% HP.');
    expect(evaluate(CLERIC, ctx())).toMatchObject({ rule: 0, action: 'revive', target: 'rogue' });
  });
  it('skips a false condition, a missing target, an ability on cooldown or without the energy; falls back to a basic attack', () => {
    const calm = ctx({ allies: ctx().allies.map(a => ({ ...a, hpPct: 90, down: false, statuses: [] })), enemies: [{ id: 'e0', hpPct: 100, boss: false, statuses: [] }] });
    expect(evaluate(CLERIC, calm)).toMatchObject({ rule: 5, action: 'attack', target: 'e0' });
    expect(evaluate(CLERIC, { ...ctx(), energy: 0 })).toMatchObject({ action: 'attack' }); // every ability costs energy
    expect(evaluate([], calm)).toEqual({ rule: -1, action: 'attack', target: 'e0' });
    expect(evaluate(CLERIC.map(r => ({ ...r, off: true })), calm)).toEqual({ rule: -1, action: 'attack', target: 'e0' });
    expect(evaluate([], { ...calm, enemies: [] })).toEqual({ rule: -1, action: 'pass', target: null });
  });
  it('group heal needs two allies under 60%; cleanse finds the ally with the status; blessing only with a boss and no blessing', () => {
    const two = ctx({ allies: ctx().allies.map(a => ({ ...a, down: false, hpPct: a.id === 'cleric' ? 90 : 50, statuses: [] })) });
    expect(evaluate(CLERIC, two)).toMatchObject({ action: 'group_heal', target: 'party' });
    const ink = ctx({ allies: ctx().allies.map(a => ({ ...a, down: false, hpPct: 90 })) });
    expect(evaluate(CLERIC, ink)).toMatchObject({ action: 'cleanse', target: 'mage' });
    const boss = ctx({ allies: ctx().allies.map(a => ({ ...a, down: false, hpPct: 90, statuses: [] })) });
    expect(evaluate(CLERIC, boss)).toMatchObject({ action: 'blessing' });
    expect(evaluate(CLERIC, { ...boss, partyStatuses: ['blessed'] })).toMatchObject({ action: 'attack' });
  });
  it('an assassin: enemy healers first, execute the weakened, save the ultimate for bosses', () => {
    const rules: Rule[] = [
      { when: { t: 'enemyHpBelow', pct: 20 }, target: 'weakestEnemy', action: 'execute' },
      { when: { t: 'bossPresent' }, target: 'boss', action: 'ultimate' },
      { when: { t: 'enemyRole', role: 'healer' }, target: 'healerEnemy', action: 'attack' },
      { when: { t: 'always' }, target: 'frontEnemy', action: 'attack' },
    ];
    const enemies = [{ id: 'a', hpPct: 100, boss: false, statuses: [] }, { id: 'h', hpPct: 100, boss: false, statuses: [], role: 'healer' as const }];
    expect(evaluate(rules, ctx({ enemies }))).toMatchObject({ rule: 2, target: 'h' });
    expect(evaluate(rules, ctx({ enemies: [...enemies, { id: 'w', hpPct: 12, boss: false, statuses: [] }] }))).toMatchObject({ rule: 0, action: 'execute', target: 'w' });
  });
  it('every preset is a working plan for every class: it always yields a legal action', () => {
    expect(Object.keys(PRESETS).sort()).toEqual(['aggressive', 'balanced', 'boss_hunter', 'defensive', 'experience', 'survival', 'treasure'].sort());
    for (const p of Object.values(PRESETS)) for (const role of ['tank', 'bruiser', 'caster', 'support'] as const) {
      const d = evaluate(p.rules[role], ctx());
      expect(['attack', 'pass', 'revive', 'greater_heal', 'group_heal', 'cleanse', 'blessing', 'execute', 'strike', 'ultimate', 'guard']).toContain(d.action);
    }
  });
});
