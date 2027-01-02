// @vitest-environment jsdom
// S5, M4: a Guild fight on the shared stage: the party of four in its rows, a floor nameplate, and the tactics rule behind
// every action, in S2's words, agreeing with S2's own rule evaluator on DESIGN §7.5's sample fight.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PRESETS, SAMPLE, STARTER_PARTY, firing } from '../stub';
import { groupBeats } from '../../../v04/ui/beats';
import { INTRO_MS, stageAt } from '../../../shift/ui/stage/BattleStage';
import { INVASION_CAP_MS, foregoneAt, paceBeats, stageDelay, type PacedBeat } from '../../../shift/ui/stage/pace';
import type { StageEvent } from '../../../shift/ui/stage/types';
import { guildCombat, heroMaxHp } from '../../combat';
import { ENDLESS } from '../../engine/content';
import type { Fighter, Rule } from '../../engine/types';
import { GuildBattle, ruleText, stageOrder, withRuleTags, type GuildStageBattle, type TacticTag } from './index';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | null = null, host: HTMLElement;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); });
afterEach(() => { reactAct(() => root?.unmount()); root = null; document.body.innerHTML = ''; vi.useRealTimers(); });
const run = (ms: number, tick = 50) => { for (let t = 0; t < ms; t += tick) reactAct(() => { vi.advanceTimersByTime(tick); }); };

/** The party in stage order (front, back, front, back) against two floor monsters; the cleric heals by rule 2. */
function fight(tag: TacticTag): GuildStageBattle {
  const units: GuildStageBattle['units'] = [
    { id: 'a1', side: 'crew', name: 'Knight', kind: 'knight', maxHp: 300, slot: 0 },
    { id: 'a2', side: 'crew', name: 'Cleric', kind: 'cleric', maxHp: 200, slot: 1 },
    { id: 'a6', side: 'crew', name: 'Barbarian', kind: 'barbarian', maxHp: 320, slot: 2 },
    { id: 'a3', side: 'crew', name: 'Mage', kind: 'mage', maxHp: 180, slot: 3 },
    { id: 'm1', side: 'enemy', name: 'Skeleton', kind: 'skeleton_clerk', maxHp: 150, slot: 0 },
    { id: 'm2', side: 'enemy', name: 'Spider', kind: 'spider_hr', maxHp: 150, slot: 1 },
  ];
  const hp = units.map(u => u.maxHp);
  return {
    units, winner: 'crew',
    events: [
      { i: 0, kind: 'start', text: '', hp: [...hp] },
      { i: 1, kind: 'action', actor: 'm1', target: 'a1', text: '', hp: [...hp] },
      { i: 2, kind: 'damage', actor: 'm1', target: 'a1', amount: 240, text: '', hp: [60, 200, 320, 180, 150, 150] },
      { i: 3, kind: 'action', actor: 'a2', target: 'a1', text: '', hp: [60, 200, 320, 180, 150, 150], tactic: tag },
      { i: 4, kind: 'heal', actor: 'a2', target: 'a1', amount: 120, text: '', hp: [180, 200, 320, 180, 150, 150] },
      { i: 5, kind: 'action', actor: 'a6', target: 'm1', text: '', hp: [180, 200, 320, 180, 150, 150], tactic: { index: 0, action: 'attack', target: 'foe_any' } },
      { i: 6, kind: 'damage', actor: 'a6', target: 'm1', amount: 150, text: '', hp: [180, 200, 320, 180, 0, 150] },
      { i: 7, kind: 'end', text: '', hp: [180, 200, 320, 180, 0, 0] },
    ],
  };
}

describe('the tactics rule behind an action', () => {
  it('in S2\'s words: the rule number, the action and its target; a fallback says no rule applied', () => {
    expect(ruleText({ index: 2, action: 'heal', target: 'ally_low' })).toBe('Rule 2: Greater Heal → Lowest ally');
    expect(ruleText({ index: 0, action: 'attack', target: 'foe_any' })).toBe('No rule applied: Basic attack → Nearest foe');
    expect(withRuleTags(fight({ index: 2, action: 'heal', target: 'ally_low' })).events[3]!.rule).toEqual({ index: 2, text: 'Rule 2: Greater Heal → Lowest ally' });
  });
  it('agrees with S2\'s evaluator on DESIGN §7.5\'s sample: Revive is cooling, so rule 2 (Greater Heal) fires', () => {
    const rules = PRESETS.Balanced!(), f = firing(rules, SAMPLE), r = rules[f.index]!;
    expect(f.skipped).toEqual([{ index: 0, why: 'cooling' }]);
    expect(ruleText({ index: f.index + 1, action: r.action, target: r.target })).toBe('Rule 2: Greater Heal → Lowest ally');
  });
  it('the party stands in its rows: front on the stage\'s front places, back behind', () => {
    expect(stageOrder(STARTER_PARTY)).toEqual(['a1', 'a2', 'a6', 'a3']);
    expect(stageOrder({ front: ['a1', null], back: [null, 'a3'] })).toEqual(['a1', 'a3']);
  });
});

describe('the Guild fight on the stage', () => {
  it('a parent that re-renders every second (the Guild clock) does not restart the fight (K1)', () => {
    vi.useFakeTimers();
    const battle = fight({ index: 2, action: 'heal', target: 'ally_low' });
    const draw = () => root!.render(<GuildBattle battle={battle} floor={43} route="Endless descent" onDone={() => {}} />);
    reactAct(() => { root = createRoot(host); draw(); });
    run(1800 + 950 * 2); // the nameplate, then beats 2 and 3: the cleric's heal is on
    expect(host.querySelector('.sh-rule')!.textContent).toBe('Rule 2: Greater Heal → Lowest ally');
    for (let k = 0; k < 3; k++) reactAct(() => { draw(); }); // new props objects, same battle
    expect(host.querySelector('[data-intro]')).toBeNull(); // not back at the nameplate
    expect(host.querySelector('.sh-rule')!.textContent).toBe('Rule 2: Greater Heal → Lowest ally');
  });
  it('a floor nameplate, then each action shows its rule beside the actor and on its plate; the verdict is the Guild\'s', () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    reactAct(() => { root = createRoot(host); root.render(<GuildBattle battle={fight({ index: 2, action: 'heal', target: 'ally_low' })} floor={43} route="Endless descent" onDone={onDone} />); });
    expect(host.querySelector('[data-intro]')!.textContent).toBe('Floor 43 Endless descent Skeleton Clerk · Spider HR');
    expect(host.querySelectorAll('.sh-fighter[data-side="crew"]')).toHaveLength(4);
    expect(host.querySelector('[data-unit="a2"]')!.hasAttribute('data-back')).toBe(true); // the cleric behind
    expect(host.querySelector('[data-unit="a1"]')!.hasAttribute('data-back')).toBe(false);
    run(1800 + 950); // the nameplate, then beat 2 (the skeleton's blow)
    expect(host.querySelector('[data-rule]')).toBeNull(); // a monster's action has no rule
    run(950); // beat 3: the cleric heals by rule 2
    expect(host.querySelector('[data-unit="a2"] [data-rule="2"]')!.textContent).toBe('Rule 2: Greater Heal → Lowest ally');
    expect(host.querySelector('[data-plate="a2"] [data-plate-rule]')!.textContent).toBe('Rule 2: Greater Heal → Lowest ally');
    run(950); // beat 4: the barbarian's fallback
    expect(host.querySelector('[data-unit="a6"] [data-rule="0"]')!.textContent).toBe('No rule applied: Basic attack → Nearest foe');
    expect(host.querySelector('[data-unit="a2"] [data-rule]')).toBeNull();
    run(2000);
    expect(host.querySelector('.sh-verdict')!.textContent).toBe('Floor cleared');
  });
});

it('an ability the engine already opened with an action keeps one beat (no second action added)', () => {
  const tag: TacticTag = { index: 1, action: 'heal', target: 'ally_low' };
  const b: GuildStageBattle = { units: [], winner: 'crew', events: [
    { i: 0, kind: 'action', actor: 'c', target: 'k', text: '', hp: [] },
    { i: 1, kind: 'heal', actor: 'c', target: 'k', amount: 40, special: 'greater_heal', text: '', hp: [], tactic: tag },
  ] };
  const out = withRuleTags(b).events;
  expect(out.map(e => e.kind)).toEqual(['action', 'heal']);
  expect(out[0]!.rule).toEqual({ index: 1, text: 'Rule 1: Greater Heal → Lowest ally' });
});

describe('over H1\'s Guild combat (src/guild/combat.ts)', () => {
  const member = (id: string, classId: string, role: Fighter['role'], rs: Rule[], hpPct = 0.5): Fighter => {
    const maxHp = heroMaxHp(classId, 3);
    return { id, classId, role, level: 3, maxHp, stance: 'balanced', rules: rs, hp: Math.round(maxHp * hpPct), energy: 100 };
  };
  const ATTACK: Rule = { when: { t: 'always' }, target: 'frontEnemy', action: 'attack' };
  const HEAL: Rule = { when: { t: 'allyHpBelow', pct: 90 }, target: 'lowestAlly', action: 'greater_heal' };
  const fightOf = () => guildCombat.fight([member('k', 'knight', 'tank', [ATTACK]), member('r', 'rogue', 'bruiser', [ATTACK]),
    member('m', 'mage', 'caster', [ATTACK]), member('c', 'cleric', 'support', [HEAL, ATTACK])], ENDLESS.foes(5), 'heal');

  it('a rule\'s ability gets its own beat under its own rule; basic actions keep theirs; every engine event still plays', () => {
    const f = fightOf(), tagged = withRuleTags(f.stage);
    const beats = groupBeats(tagged.events) as { events: StageEvent[] }[];
    const healBeats = beats.filter(b => b.events.some(e => e.kind === 'heal' && e.special));
    expect(healBeats.length).toBeGreaterThan(0);
    for (const b of healBeats) {
      expect(b.events[0]).toMatchObject({ kind: 'action', actor: 'c', rule: { index: 1, text: 'Rule 1: Greater Heal → Lowest ally' } });
      expect(b.events.slice(1).every(e => e.kind !== 'action')).toBe(true);
    }
    // Nothing of the engine's is lost: dropping the added action events gives back its stream.
    const added = tagged.events.filter((e, k) => e.kind === 'action' && e.special && tagged.events[k + 1]?.special === e.special && tagged.events[k + 1]?.kind !== 'action');
    expect(tagged.events.length - added.length).toBe(f.stage.events.length);
    const crew = new Set(tagged.units.filter(u => u.side === 'crew').map(u => u.id));
    expect(tagged.events.filter(e => e.kind === 'action' && !e.special && crew.has(e.actor ?? '')).every(e => !!e.rule)).toBe(true); // every hero action; foes have no tactics
    expect(stageAt(tagged, tagged.events).hp).toEqual(stageAt(tagged, f.stage.events).hp);
  });
  it('the crew stands in stageOrder, and the floor fight plays in about 12 s at 1× (Finish once decided)', () => {
    const f = fightOf(), tagged = withRuleTags(f.stage);
    expect(f.stage.units.filter(u => u.side === 'crew').map(u => u.id)).toEqual(['k', 'm', 'r', 'c']);
    const paced = paceBeats(groupBeats(tagged.events) as PacedBeat[], tagged.units.length, INVASION_CAP_MS, INTRO_MS);
    expect(INTRO_MS + paced.length * stageDelay(1)).toBeLessThanOrEqual(INVASION_CAP_MS);
    expect(foregoneAt(tagged, paced)).toBeLessThanOrEqual(paced.length);
    // The rule's ability survives the cap as its own beat, so its chip still shows.
    expect(paced.some(b => !b.summary && b.events[0]?.rule?.text === 'Rule 1: Greater Heal → Lowest ally')).toBe(true);
  });
});
