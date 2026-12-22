import { describe, expect, it } from 'vitest';
import { CONTENT } from '../src/engine/content';
import { createRun, generateHero, type RunState } from '../src/engine/state';
import { advanceBattle, beginBattle, type BattleSession } from '../src/engine/combat';
import { applyUpgrade, chooseStarter, installTrap, recruitAtCost } from '../src/engine/layout';
import { battleReward, eligibleUpgrade, monsterStats, trapCost } from '../src/engine/modifiers';
import { createQuarter, dispatchQuarter, type QuarterCommand, type QuarterState } from '../src/engine/quarter';
import { decodeQuarter, encodeQuarter } from '../src/engine/save';

const fixed: Record<number, string> = {
  1: 'starter-build', 2: 'combat', 4: 'construction', 5: 'elite-review',
  6: 'upgrade', 9: 'construction', 10: 'elite-review', 12: 'upgrade', 14: 'preparation', 15: 'champion',
};
const randomKinds = ['combat', 'event', 'upgrade', 'merchant', 'recruit'];

function choose(state: QuarterState, optionId: string): QuarterState {
  if (!state.pending) throw Error('Expected a pending offer');
  return dispatchQuarter(state, { type: 'choose', incident: state.run.incident, offerId: state.pending.id, optionId });
}
function start(state: QuarterState) {
  return dispatchQuarter(state, { type: 'start-battle', incident: state.run.incident });
}
function advance(state: QuarterState, steps: number) {
  if (!state.battle) throw Error('Expected a battle');
  return dispatchQuarter(state, { type: 'advance-battle', incident: state.run.incident, cursor: state.battle.cursor, steps });
}
function next(state: QuarterState) {
  return dispatchQuarter(state, { type: 'next', incident: state.run.incident });
}
function reject(state: QuarterState, command: QuarterCommand) {
  const before = structuredClone(state);
  expect(() => dispatchQuarter(state, command)).toThrow();
  expect(state).toEqual(before);
}

const paths = (state: QuarterState) => state.run.rooms.filter(r => r.definitionId !== 'BLACKSMITH');

function invariants(state: QuarterState): void {
  expect(state.run.gold).toBeGreaterThanOrEqual(0);
  expect(state.run.core.hp).toBeGreaterThanOrEqual(0);
  expect(state.run.core.hp).toBeLessThanOrEqual(40);
  expect(state.run.shift).toBe(1 + Math.floor((state.run.incident - 1) / 5));
  expect(state.run.roster.length).toBeLessThanOrEqual(4);
  expect(paths(state).length).toBeLessThanOrEqual(3);
  expect(state.run.rooms.filter(r => r.definitionId === 'BLACKSMITH').length).toBeLessThanOrEqual(1);
  if (state.run.incident <= 5) expect(state.run.rooms.some(r => r.definitionId === 'BLACKSMITH')).toBe(false);
  const occupied = state.run.rooms.flatMap(r => r.occupantIds);
  expect(new Set(occupied).size).toBe(occupied.length);
  expect(occupied.every(id => state.run.roster.some(m => m.id === id))).toBe(true);
  for (const room of state.run.rooms) {
    const definition = CONTENT.rooms.find(r => r.id === room.definitionId)!;
    expect(room.occupantIds.length).toBeLessThanOrEqual(definition.capacity);
    if (room.attachedPathId) expect(paths(state).some(p => p.id === room.attachedPathId && p.occupantIds.length > 0)).toBe(true);
  }
  expect(state.history.map(record => record.incident)).toEqual(Array.from({ length: state.history.length }, (_, index) => index + 1));
  for (const record of state.history) {
    if (fixed[record.incident]) expect(record.kind).toBe(fixed[record.incident]);
    else expect(randomKinds).toContain(record.kind);
  }
  if (state.pending) {
    const { kind, options } = state.pending;
    const ids = options.map(o => o.id);
    expect(new Set(ids).size).toBe(ids.length);
    if (fixed[state.run.incident]) expect(kind).toBe(fixed[state.run.incident]);
    else expect(randomKinds).toContain(kind);
    if (state.stage === 'starter' || state.stage === 'choice') {
      expect(ids.length).toBeGreaterThan(0);
      for (const option of options) {
        expect(Number.isSafeInteger(option.cost)).toBe(true);
        expect(option.cost).toBeGreaterThanOrEqual(0);
        expect(option.cost).toBeLessThanOrEqual(state.run.gold);
      }
      if (kind === 'construction' || kind === 'starter-build') expect(ids.filter(id => id.startsWith('build:') || id.startsWith('starter:')).length).toBeLessThanOrEqual(3);
      if (kind === 'upgrade' || kind === 'recruit') expect(ids.filter(id => id !== 'skip').length).toBeLessThanOrEqual(3);
    }
    if (state.pending.hero) {
      const elite = kind === 'elite-review';
      const reference = generateHero(state.run.seed, state.run.incident, elite);
      expect(state.pending.hero).toEqual(reference);
      expect(state.pending.battleKind).toBe(elite ? 'elite' : kind === 'champion' ? 'champion' : 'regular');
    }
  }
}

function fillRooms(state: QuarterState): QuarterState {
  for (const member of state.run.roster) {
    if (state.run.rooms.some(room => room.occupantIds.includes(member.id))) continue;
    const target = paths(state).find(room => room.occupantIds.length < CONTENT.rooms.find(r => r.id === room.definitionId)!.capacity);
    if (target) state = dispatchQuarter(state, { type: 'assign', incident: state.run.incident, rosterId: member.id, roomId: target.id });
  }
  return state;
}

/** Deterministic plausible player: prioritize occupied rooms/units, then upgrades and traps. */
function choicePolicy(state: QuarterState, starter: string, defensive: boolean): string {
  const pending = state.pending!;
  const ids = pending.options.map(o => o.id);
  if (state.stage === 'starter') return `starter:${starter}`;
  const candidates: string[] = [];
  if (!defensive) candidates.push('skip', 'event:MIMIC_ACCOUNTANT:decline', 'event:LOST_TOURIST:charge');
  else {
    if (pending.kind === 'construction') candidates.push(
      ...(state.run.roster.length >= 3 && paths(state).length === 1 ? ['build:GOBLIN_BARRACKS'] : []),
      'build:BLACKSMITH', 'build:GOBLIN_BARRACKS', 'build:MIMIC_NEST', 'build:SPIKE_CORRIDOR');
    if (pending.kind === 'upgrade') candidates.push(
      'upgrade:U_EXTRA_STAFF',
      ...(state.run.core.hp <= 29 ? ['upgrade:U_BREAK_ROOM'] : []),
      ...(starter === 'MIMIC_NEST' ? ['upgrade:U_BETTER_CHEST'] : []),
      'upgrade:U_GOBLIN_TOOLS', 'upgrade:U_TIGHT_SCHEDULE', 'upgrade:U_TOUGH_HIDE', 'upgrade:U_HAZARD_PAY',
      'upgrade:U_TOXIC_VENTS', 'upgrade:U_BREAK_ROOM');
    if (pending.kind === 'recruit') candidates.push('recruit:MIMIC', 'recruit:GOBLIN_GUARD', 'recruit:SPIDER');
    if (pending.kind === 'event') candidates.push(
      'event:GOBLIN_UNION:recruit', 'event:SUSPICIOUS_EGG:recruit', 'event:LOST_TOURIST:employ',
      ...(state.run.core.hp <= 36 ? ['event:DUNGEON_INSPECTOR:repair'] : []), 'event:MIMIC_ACCOUNTANT:decline');
    if (pending.kind === 'merchant' || pending.kind === 'preparation') candidates.push(
      ...ids.filter(id => id.startsWith('trap:NET:')), ...ids.filter(id => id.startsWith('trap:POISON_DART:')), ...ids.filter(id => id.startsWith('trap:DARTS:')));
    candidates.push('skip', 'event:LOST_TOURIST:charge');
  }
  return candidates.find(id => ids.includes(id)) ?? ids[0]!;
}

function play(seed: string, starter: string, defensive = true, onState?: (state: QuarterState) => void): QuarterState {
  let state = createQuarter(seed);
  for (let iteration = 0; iteration < 180; iteration++) {
    onState?.(state);
    if (state.stage === 'complete') return state;
    else if (state.stage === 'starter' || state.stage === 'choice') state = choose(state, choicePolicy(state, starter, defensive));
    else if (state.stage === 'ready') {
      if (defensive) state = fillRooms(state);
      else {
        for (const room of paths(state)) for (const rosterId of room.occupantIds) {
          state = dispatchQuarter(state, { type: 'assign', incident: state.run.incident, rosterId, roomId: null });
        }
      }
      state = start(state);
    } else if (state.stage === 'combat') {
      const pendingHero = state.pending?.hero;
      if (pendingHero) expect(state.battle?.hero).toEqual(pendingHero);
      state = advance(state, 10000);
    } else {
      if (defensive) state = fillRooms(state);
      state = next(state);
    }
  }
  throw Error('Quarter did not finish within fixture command bound');
}

describe('P00-03 — deterministic quarter progression', () => {
  it.each([
    ['GOBLIN_BARRACKS', 'GOBLIN_GUARD', true],
    ['MIMIC_NEST', 'MIMIC', true],
    ['SPIKE_CORRIDOR', 'GOBLIN_GUARD', false],
  ] as const)('consumes only the offered free starter %s once and opens routine combat', (roomId, recruitId, assigned) => {
    const original = createQuarter('qa-starter');
    const before = structuredClone(original);
    expect(original.stage).toBe('starter');
    expect(original.run.gold).toBe(25);
    expect(original.pending?.options.map(o => o.id)).toEqual(original.run.roomOffer.map(id => `starter:${id}`));
    const selected = choose(original, `starter:${roomId}`);
    expect(original).toEqual(before);
    expect(selected.stage).toBe('ready');
    expect(selected.run.incident).toBe(2);
    expect(selected.run.gold).toBe(25);
    expect(selected.run.rooms).toHaveLength(1);
    expect(selected.run.rooms[0]?.definitionId).toBe(roomId);
    expect(selected.run.roster).toHaveLength(1);
    expect(selected.run.roster[0]?.definitionId).toBe(recruitId);
    expect(selected.run.rooms[0]?.occupantIds).toEqual(assigned ? [selected.run.roster[0]!.id] : []);
    expect(selected.history).toHaveLength(1);
    expect(selected.history[0]).toMatchObject({ incident: 1, kind: 'starter-build', gold: 25, coreHp: 40, defeated: false });
    expect(selected.pending).toMatchObject({ kind: 'combat', hero: generateHero(original.run.seed, 2) });
    expect(selected.journal).toHaveLength(1);
    reject(selected, selected.journal[0]!);
  });

  it('rejects unknown options, wrong offer/incident, premature next, last-path removal and combat edits atomically', () => {
    const initial = createQuarter('qa-stale');
    reject(initial, { type: 'next', incident: 1 });
    reject(initial, { type: 'choose', incident: 1, offerId: initial.pending!.id, optionId: 'starter:BLACKSMITH' });
    reject(initial, { type: 'choose', incident: 1, offerId: 'wrong', optionId: 'starter:MIMIC_NEST' });
    const ready = choose(initial, 'starter:GOBLIN_BARRACKS');
    reject(ready, { type: 'next', incident: 2 });
    reject(ready, { type: 'start-battle', incident: 1 });
    reject(ready, { type: 'remove', incident: 2, roomId: ready.run.rooms[0]!.id });
    reject(ready, { type: 'attach', incident: 2, supportId: ready.run.rooms[0]!.id, pathId: ready.run.rooms[0]!.id });
    const combat = start(ready);
    reject(combat, { type: 'start-battle', incident: 2 });
    reject(combat, { type: 'assign', incident: 2, roomId: null, rosterId: ready.run.roster[0]!.id });
    reject(combat, { type: 'advance-battle', incident: 2, cursor: 1, steps: 1 });
    reject(combat, { type: 'advance-battle', incident: 2, cursor: 0, steps: 0 });
    reject(combat, { type: 'advance-battle', incident: 2, cursor: 0, steps: 1.5 });
    const moved = advance(combat, 1);
    reject(moved, { type: 'advance-battle', incident: 2, cursor: 0, steps: 1 });
    reject(moved, { type: 'next', incident: 2 });
  });

  it('pause consumes no state; one-event, four-event and instant replay agree excluding input journal', () => {
    const initial = start(choose(createQuarter('qa-replay'), 'starter:MIMIC_NEST'));
    const before = structuredClone(initial);
    let one = initial;
    while (one.stage === 'combat') one = advance(one, 1);
    let two = initial;
    while (two.stage === 'combat') two = advance(two, 2);
    let four = initial;
    while (four.stage === 'combat') four = advance(four, 4);
    const instant = advance(initial, 10000);
    const snapshot = (state: QuarterState) => { const { journal: _journal, ...rest } = state; return rest; };
    expect(initial).toEqual(before);
    expect(snapshot(one)).toEqual(snapshot(two));
    expect(snapshot(one)).toEqual(snapshot(four));
    expect(snapshot(one)).toEqual(snapshot(instant));
    expect(instant.stage).toBe('review');
    expect(instant.run.gold).toBe(33);
    expect(instant.history).toHaveLength(2);
    expect(instant.history[1]).toMatchObject({ incident: 2, gold: 33, defeated: true });
    reject(instant, { type: 'advance-battle', incident: 2, cursor: initial.battle!.cursor, steps: 10000 });
    const after = next(instant);
    expect(after.run.incident).toBe(3);
    expect(after.history).toHaveLength(2);
    expect(after.battle).toBeNull();
  });

  it('abandon is explicit and terminal without new reward or encounter history', () => {
    const initial = start(choose(createQuarter('qa-abandon'), 'starter:MIMIC_NEST'));
    const ended = dispatchQuarter(initial, { type: 'abandon', incident: 2 });
    expect(ended.stage).toBe('complete');
    expect(ended.outcome).toBe('abandoned');
    expect(ended.run.gold).toBe(initial.run.gold);
    expect(ended.history).toEqual(initial.history);
    reject(ended, { type: 'next', incident: 2 });
    reject(ended, { type: 'abandon', incident: 2 });
  });

  it('same seed and recorded legal commands replay actual events; different seeds yield varied hero identities and incident kinds', () => {
    const original = play('qa-variety-0', 'MIMIC_NEST');
    const replay = original.journal.reduce(dispatchQuarter, createQuarter(original.run.seed));
    expect(replay).toEqual(original);
    const names = new Set<string>();
    const kinds = new Set<string>();
    for (let i = 0; i < 16; i++) play(`qa-variety-${i}`, 'MIMIC_NEST', true, state => {
      if (state.pending?.hero) names.add(state.pending.hero.name);
      if (state.pending && [3, 7, 8, 11, 13].includes(state.run.incident)) kinds.add(state.pending.kind);
    });
    expect(names.size).toBeGreaterThan(4);
    expect(kinds.size).toBeGreaterThanOrEqual(3);
  });

  it('tests full legal champion wins on distinct starters and a real core-zero loss, respecting all guaranteed incidents', () => {
    // Same seed, materially different legal decisions. Explicit fixtures pin the viability evidence.
    const wins = ['GOBLIN_BARRACKS', 'MIMIC_NEST'].map(starter => play('qa-run-0', starter, true, invariants));
    expect(wins).toHaveLength(2);
    for (const state of wins) {
      expect(state.outcome).toBe('victory');
      expect(state.run.incident).toBe(15);
      expect(state.history).toHaveLength(15);
      expect(state.history.at(-1)).toMatchObject({ incident: 15, kind: 'champion', defeated: true });
      expect(state.run.core.hp).toBeGreaterThan(0);
      expect(state.battle?.kind).toBe('champion');
      expect(state.battle?.outcome).toBe('win');
      expect(state.battle?.hero).toMatchObject({ classId: 'PALADIN', personalityId: 'RECKLESS', maxHp: 38, level: 4, attack: 9, defense: 3 });
      expect(state.battle?.reward).toBe(20);
      expect(decodeQuarter(encodeQuarter(state))).toEqual(state);
      reject(state, { type: 'next', incident: 15 });
    }
    expect(wins.map(w => w.run.core.hp)).toEqual([29, 1]);
    expect(wins.map(w => w.run.gold)).toEqual([25, 35]);
    expect(wins[0]!.run.rooms.map(r => r.definitionId)).toEqual(['GOBLIN_BARRACKS', 'GOBLIN_BARRACKS', 'BLACKSMITH']);
    expect(wins[1]!.run.rooms.map(r => r.definitionId)).toEqual(['MIMIC_NEST', 'GOBLIN_BARRACKS', 'BLACKSMITH']);
    const loss = play('qa-loss', 'SPIKE_CORRIDOR', false, invariants);
    expect(loss.outcome).toBe('defeat');
    expect(loss.run.core.hp).toBe(0);
    expect(loss.run.incident).toBe(5);
    expect(loss.run.gold).toBe(41);
    expect(decodeQuarter(encodeQuarter(loss))).toEqual(loss);
    expect(loss.battle?.outcome).toBe('loss');
    expect(loss.battle?.reward).toBe(0);
    expect(loss.history.at(-1)?.defeated).toBe(false);
  });

  it('every offered event, merchant, recruit and upgrade branch is legal, priced correctly and consumed only once', () => {
    const seen = new Set<string>();
    const coinResults = new Set<number>();
    for (let i = 0; i < 48; i++) {
      play(`qa-option-${i}`, 'GOBLIN_BARRACKS', true, state => {
        if (state.stage !== 'choice' || !state.pending) return;
        const before = structuredClone(state);
        for (const option of state.pending.options) {
          const [type, id, target] = option.id.split(':');
          if (!['event', 'trap', 'recruit', 'upgrade', 'skip'].includes(type!)) continue;
          const after = choose(state, option.id);
          expect(state).toEqual(before);
          expect(after.stage).toBe('review');
          expect(after.history).toHaveLength(state.history.length + 1);
          expect(after.journal).toHaveLength(state.journal.length + 1);
          expect(() => choose(after, option.id)).toThrow();
          if (type === 'skip') {
            expect(after.run).toEqual(state.run);
          } else if (type === 'event') {
            const event = CONTENT.events.find(entry => entry.id === id)!;
            const choice = event.choices.find(entry => entry.id === target)!;
            seen.add(event.id);
            expect(option.cost).toBe(choice.cost ?? 0);
            expect(after.run.roster.length).toBe(state.run.roster.length + (choice.recruitId ? 1 : 0));
            if (choice.recruitId) expect(after.run.roster.at(-1)?.definitionId).toBe(choice.recruitId);
            expect(after.run.core.hp).toBe(Math.min(40, state.run.core.hp + (choice.repair ?? 0)));
            const delta = after.run.gold - state.run.gold;
            if (choice.chance) {
              expect(option.description).toContain('1/2');
              expect(option.description).toContain('gain 8');
              expect(option.description).toContain('lose 4');
              expect([8, -4]).toContain(delta);
              coinResults.add(delta);
              const restored = decodeQuarter(encodeQuarter(state));
              expect(choose(restored, option.id)).toEqual(after);
            } else expect(delta).toBe((choice.reward ?? 0) - (choice.cost ?? 0));
          } else if (type === 'trap') {
            const roomId = option.id.split(':').slice(2).join(':');
            const room = state.run.rooms.find(r => r.id === roomId)!;
            expect(room.trapId).toBeUndefined();
            const trap = CONTENT.traps.find(t => t.id === id)!;
            const discount = (state.run.upgradeIds ?? []).includes('U_CHEAP_BOLTS') ? 2 : 0;
            const cost = trap.cost - discount;
            seen.add(trap.id);
            expect(option.cost).toBe(cost);
            expect(after.run.gold).toBe(state.run.gold - cost);
            expect(after.run.rooms.find(r => r.id === roomId)?.trapId).toBe(id);
          } else if (type === 'recruit') {
            const monster = CONTENT.monsters.find(m => m.id === id)!;
            seen.add('recruit');
            expect(option.cost).toBe(monster.recruitmentCost);
            expect(after.run.gold).toBe(state.run.gold - monster.recruitmentCost!);
            expect(after.run.roster.length).toBe(state.run.roster.length + 1);
            expect(after.run.roster.at(-1)?.definitionId).toBe(id);
            expect(after.run.rooms).toEqual(state.run.rooms);
          } else {
            const upgrade = CONTENT.upgrades.find(u => u.id === id)!;
            seen.add(upgrade.id);
            expect(option.cost).toBe(0);
            expect(after.run.gold).toBe(state.run.gold);
            expect(after.run.upgradeIds).toEqual([...(state.run.upgradeIds ?? []), id]);
            if (!upgrade.repeatable) expect(state.run.upgradeIds).not.toContain(id);
          }
          invariants(after);
        }
      });
    }
    expect(coinResults).toEqual(new Set([8, -4]));
    expect([...CONTENT.events.map(e => e.id), ...CONTENT.traps.map(t => t.id), 'recruit'].every(id => seen.has(id))).toBe(true);
    expect(CONTENT.upgrades.every(upgrade => seen.has(upgrade.id))).toBe(true);
  });

  it('construction shows the exact price, requires one offered choice, and supports only occupied paths after shift one', () => {
    let purchasedSupport = false;
    let purchasedPath = false;
    for (let i = 0; i < 80 && (!purchasedPath || !purchasedSupport); i++) {
      play(`qa-build-${i}`, 'GOBLIN_BARRACKS', true, state => {
        if (state.stage !== 'choice' || state.pending?.kind !== 'construction') return;
        const building = state.pending.options.find(o => o.id === 'build:BLACKSMITH') ?? state.pending.options.find(o => o.id === 'build:GOBLIN_BARRACKS');
        if (!building) return;
        const id = building.id.slice('build:'.length);
        const built = choose(state, building.id);
        const room = built.run.rooms.at(-1)!;
        expect(room.definitionId).toBe(id);
        expect(building.cost).toBe(id === 'BLACKSMITH' ? 14 : 16);
        expect(built.run.gold).toBe(state.run.gold - building.cost);
        expect(built.run.roster).toEqual(state.run.roster);
        expect(built.stage).toBe('review');
        expect(built.history).toHaveLength(state.history.length + 1);
        reject(built, built.journal.at(-1)!);
        reject(state, { type: 'remove', incident: state.run.incident, roomId: state.run.rooms[0]!.id });
        if (id === 'BLACKSMITH') {
          purchasedSupport = true;
          expect(state.run.incident).toBeGreaterThan(5);
          expect(state.run.rooms.some(r => r.id === room.attachedPathId && r.occupantIds.length > 0)).toBe(true);
          const incident = built.run.incident;
          const target = built.run.rooms.find(r => r.id === room.attachedPathId)!;
          reject(built, { type: 'attach', incident, supportId: room.id, pathId: target.id });
          const targetIndex = paths(built).findIndex(r => r.id === target.id);
          const direction = targetIndex === 0 ? 1 : -1;
          const reordered = dispatchQuarter(built, { type: 'move', incident, roomId: target.id, direction });
          expect(paths(reordered).findIndex(r => r.id === target.id)).toBe(targetIndex + direction);
          expect(reordered.run.rooms.find(r => r.id === room.id)?.attachedPathId).toBe(target.id);
          let moved = reordered;
          for (const rosterId of target.occupantIds) {
            moved = dispatchQuarter(moved, { type: 'assign', incident, rosterId, roomId: null });
          }
          expect(moved.run.rooms.find(r => r.id === room.id)?.attachedPathId).toBeUndefined();
          reject(moved, { type: 'attach', incident, supportId: room.id, pathId: target.id });
          const assigned = dispatchQuarter(moved, { type: 'assign', incident, rosterId: target.occupantIds[0]!, roomId: target.id });
          const attached = dispatchQuarter(assigned, { type: 'attach', incident, supportId: room.id, pathId: target.id });
          expect(attached.run.rooms.find(r => r.id === room.id)?.attachedPathId).toBe(target.id);
          expect(attached.run.gold).toBe(built.run.gold);
          expect(decodeQuarter(encodeQuarter(attached))).toEqual(attached);
          const removed = dispatchQuarter(attached, { type: 'remove', incident, roomId: target.id });
          expect(removed.run.rooms.some(r => r.id === target.id)).toBe(false);
          expect(removed.run.rooms.find(r => r.id === room.id)?.attachedPathId).toBeUndefined();
          expect(removed.run.roster).toEqual(attached.run.roster);
          expect(removed.run.gold).toBe(attached.run.gold);
        } else purchasedPath = true;
      });
    }
    expect(purchasedPath).toBe(true);
    expect(purchasedSupport).toBe(true);
  });
});

function runFixture(starter = 'GOBLIN_BARRACKS'): RunState { return chooseStarter(createRun('qa-modifiers'), starter); }
function warrior(run: RunState) {
  return { ...generateHero(run.seed, run.incident), classId: 'WARRIOR', personalityId: 'GREEDY', hp: 18, maxHp: 18, attack: 4, defense: 2 };
}
function battle(run: RunState): BattleSession { return beginBattle(run, warrior(run), 'regular').battle; }

describe('P00-03 — upgrades change actual economy, timeline, and settlement', () => {
  it('guard and mimic attack increases affect attack events; tough hide increases starting HP', () => {
    const run = runFixture();
    const tools = applyUpgrade(run, 'U_GOBLIN_TOOLS');
    const tougher = applyUpgrade(tools, 'U_TOUGH_HIDE');
    expect(monsterStats(tougher, 'GOBLIN_GUARD')).toEqual({ hp: 17, attack: 6, defense: 2 });
    expect(monsterStats(tougher, 'SPIDER')).toEqual({ hp: 13, attack: 3, defense: 0 });
    expect(monsterStats(tougher, 'MIMIC')).toEqual({ hp: 15, attack: 5, defense: 1 });
    const attack = (source: BattleSession, id: string) => source.events.find(event => event.kind === 'attack' && event.sourceId === id)?.amount;
    const member = run.roster[0]!.id;
    expect(attack(battle(run), member)).toBe(2);
    expect(attack(battle(tougher), member)).toBe(4);
    expect(battle(tougher).initial.monsterHp[member]).toBe(17);
    const mimicRun = runFixture('MIMIC_NEST');
    const mimicId = mimicRun.roster[0]!.id;
    expect(attack(battle(mimicRun), mimicId)).toBe(5); // Greedy opening +2
    expect(attack(battle(applyUpgrade(mimicRun, 'U_BETTER_CHEST')), mimicId)).toBe(7);
    expect(run.upgradeIds).toEqual([]);
    expect(eligibleUpgrade(tools, 'U_GOBLIN_TOOLS')).toBe(false);
    expect(() => applyUpgrade(tools, 'U_GOBLIN_TOOLS')).toThrow();
  });

  it('hazard pay affects both direct damage sources, toxic vents affects actual poison ticks, and cheap bolts is charged', () => {
    const run = runFixture('SPIKE_CORRIDOR');
    const cheap = applyUpgrade(run, 'U_CHEAP_BOLTS');
    expect(trapCost(cheap, 'DARTS')).toBe(4);
    const darts = installTrap(cheap, run.rooms[0]!.id, 'DARTS');
    expect(darts.gold).toBe(21);
    const direct = battle(applyUpgrade(darts, 'U_HAZARD_PAY'));
    expect(direct.events.filter(e => e.kind === 'trap').map(e => e.amount)).toEqual([6, 5]);
    const poison = installTrap(run, run.rooms[0]!.id, 'POISON_DART');
    const ticks = (state: RunState) => battle(state).events.filter(e => e.kind === 'damage' && e.message.includes('(poison)')).map(e => e.amount);
    expect(ticks(poison)).toEqual([2, 2]);
    expect(ticks(applyUpgrade(poison, 'U_TOXIC_VENTS'))).toEqual([3, 3]);
  });

  it('lord damage, regular/elite rewards, upgrade identity and no champion fee bonus are observable', () => {
    const run = runFixture('SPIKE_CORRIDOR');
    const boosted = applyUpgrade(applyUpgrade(run, 'U_TIGHT_SCHEDULE'), 'U_CUSTOMER_FEES');
    const old = beginBattle(run, warrior(run));
    const upgraded = beginBattle(boosted, warrior(boosted));
    const lordDamage = (source: BattleSession) => source.events.find(e => e.kind === 'attack' && e.sourceId === 'GOBLIN_KING')?.amount;
    expect(lordDamage(old.battle)).toBe(3);
    expect(lordDamage(upgraded.battle)).toBe(5);
    expect(old.battle.id).not.toBe(upgraded.battle.id);
    expect(old.battle.reward).toBe(8);
    expect(upgraded.battle.reward).toBe(11);
    expect(() => advanceBattle(old.run, upgraded.battle, 10000)).toThrow();
    const won = advanceBattle(upgraded.run, upgraded.battle, 10000);
    expect(won.run.gold).toBe(36);
    expect(upgraded.run.gold).toBe(25);
    const elite = beginBattle(boosted, warrior(boosted), 'elite');
    const champion = beginBattle(boosted, warrior(boosted), 'champion');
    expect(elite.battle.reward).toBe(15);
    expect(champion.battle.reward).toBe(20);
    expect(battleReward(boosted, 'champion')).toBe(20);
  });

  it('repair caps at 40 and cannot be obtained at full health; free hire is real, capacity-bound and cannot repeat', () => {
    const healthy = runFixture();
    expect(eligibleUpgrade(healthy, 'U_BREAK_ROOM')).toBe(false);
    expect(() => applyUpgrade(healthy, 'U_BREAK_ROOM')).toThrow();
    const damaged = { ...healthy, core: { ...healthy.core, hp: 31 } };
    const first = applyUpgrade(damaged, 'U_BREAK_ROOM');
    const second = applyUpgrade(first, 'U_BREAK_ROOM');
    expect(first.core.hp).toBe(37);
    expect(second.core.hp).toBe(40);
    expect(second.upgradeIds).toEqual(['U_BREAK_ROOM', 'U_BREAK_ROOM']);
    expect(eligibleUpgrade(second, 'U_BREAK_ROOM')).toBe(false);
    const staff = applyUpgrade(healthy, 'U_EXTRA_STAFF');
    expect(staff.roster).toHaveLength(2);
    expect(staff.roster[1]).toMatchObject({ definitionId: 'GOBLIN_GUARD' });
    expect(staff.gold).toBe(25);
    expect(() => applyUpgrade(staff, 'U_EXTRA_STAFF')).toThrow();
    let full = healthy;
    for (let i=0; i<3; i++) full = recruitAtCost(full, 'MIMIC', 0);
    expect(full.roster).toHaveLength(4);
    expect(eligibleUpgrade(full, 'U_EXTRA_STAFF')).toBe(false);
    expect(() => applyUpgrade(full, 'U_EXTRA_STAFF')).toThrow();
  });
});
