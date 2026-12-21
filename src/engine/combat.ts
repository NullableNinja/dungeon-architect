import { CONTENT } from './content';
import { battleReward, entryDamage, lordAttack, monsterStats, poisonDamage } from './modifiers';
import { generateHero, type Hero, type RunState } from './state';

export type BattleKind = 'regular' | 'elite' | 'champion';

export interface BattleSnapshot {
  heroHp: number;
  coreHp: number;
  monsterHp: Record<string, number>;
  roomId: string | null;
}

export interface BattleEvent {
  id: string;
  kind: 'entry' | 'trap' | 'attack' | 'damage' | 'status' | 'ko' | 'exit' | 'reward' | 'settlement' | 'timeout';
  message: string;
  sourceId?: string;
  targetId?: string;
  amount?: number;
  snapshot: BattleSnapshot;
}

export interface BattleSession {
  id: string;
  hero: Hero;
  kind: BattleKind;
  cursor: number;
  initial: BattleSnapshot;
  events: BattleEvent[];
  outcome: 'win' | 'loss' | 'retreat';
  reward: number;
}

type MonsterDefinition = (typeof CONTENT.monsters)[number];
type EventDetail = Pick<BattleEvent, 'sourceId' | 'targetId' | 'amount'>;
type CombatResult = { run: RunState; battle: BattleSession };

function natural(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

function positive(value: number): boolean {
  return natural(value) && value > 0;
}

function requireValue<T>(entry: T | undefined, message: string): T {
  if (!entry) throw new Error(message);
  return entry;
}

/** Pure, collision-free mechanical identity of the pre-battle state. Display names are cosmetic. */
function battleId(run: RunState, hero: Hero, kind: BattleKind): string {
  return 'battle:' + JSON.stringify([
    run.version, run.seed, run.incident, run.gold, run.core.hp, run.core.maxHp,
    run.roster.map(member => [member.id, member.definitionId]),
    run.rooms.map(room => [
      room.id, room.definitionId, room.occupantIds, room.trapId ?? null, room.attachedPathId ?? null,
    ]),
    hero.id, hero.classId, hero.personalityId, hero.level, hero.hp, hero.maxHp, hero.attack, hero.defense,
    kind, run.upgradeIds ?? [],
    ...(run.companyBonuses ? [run.companyBonuses] : []),
  ]);
}

function assertHero(run: RunState, hero: Hero): void {
  if (hero.id !== generateHero(run.seed, run.incident).id
      || !CONTENT.classes.some(entry => entry.id === hero.classId)
      || !CONTENT.personalities.some(entry => entry.id === hero.personalityId)
      || !positive(hero.level) || !positive(hero.maxHp) || !positive(hero.hp) || hero.hp > hero.maxHp
      || !positive(hero.attack) || !natural(hero.defense)) {
    throw new Error('Invalid hero for this incident.');
  }
}

/** Precompute one complete combat using only the immutable run snapshot and authored content. */
function simulateBattle(run: RunState, inputHero: Hero, kind: BattleKind): BattleSession {
  const hero = { ...inputHero };
  const id = battleId(run, hero, kind);
  const heroClass = requireValue(CONTENT.classes.find(entry => entry.id === hero.classId), 'Unknown hero class.');
  const personality = requireValue(CONTENT.personalities.find(entry => entry.id === hero.personalityId), 'Unknown hero personality.');
  const roster = new Map<string, MonsterDefinition>();
  for (const member of run.roster) {
    if (!member.id || roster.has(member.id) || member.id === hero.id || member.id === CONTENT.lord.id) {
      throw new Error('Invalid or duplicate roster identity.');
    }
    const definition = requireValue(CONTENT.monsters.find(entry => entry.id === member.definitionId), 'Unknown roster member.');
    roster.set(member.id, { ...definition, ...monsterStats(run, member.definitionId) });
  }
  if (roster.size > CONTENT.rules.rosterCapacity) throw new Error('Roster capacity exceeded.');

  const roomIds = new Set<string>();
  const assignedIds = new Set<string>();
  const rooms = run.rooms.map(room => {
    if (!room.id || roomIds.has(room.id) || room.id === CONTENT.lord.id) throw new Error('Invalid or duplicate room identity.');
    roomIds.add(room.id);
    const definition = requireValue(CONTENT.rooms.find(entry => entry.id === room.definitionId), 'Unknown room definition.');
    if (room.occupantIds.length > definition.capacity) throw new Error('Room capacity exceeded.');
    for (const occupant of room.occupantIds) {
      if (!roster.has(occupant) || assignedIds.has(occupant)) throw new Error('Invalid or duplicate room occupant.');
      assignedIds.add(occupant);
    }
    if (room.trapId && (definition.trapSlots < 1 || !CONTENT.traps.some(entry => entry.id === room.trapId))) {
      throw new Error('Invalid room trap.');
    }
    return { ...room, definition };
  });
  const paths = rooms.filter(room => room.definition.kind === 'path');
  const supports = rooms.filter(room => room.definition.kind === 'support');
  if (!paths.length || paths.length > CONTENT.rules.pathSlots || supports.length > CONTENT.rules.supportSlots) {
    throw new Error('Invalid dungeon path or support capacity.');
  }
  if (supports.length && run.incident <= CONTENT.rules.supportUnlockIncident) {
    throw new Error('Support rooms are not unlocked.');
  }
  for (const support of supports) {
    if (support.attachedPathId && !paths.some(room => room.id === support.attachedPathId && room.occupantIds.length)) {
      throw new Error('Invalid support room attachment.');
    }
  }

  const monsterHp: Record<string, number> = Object.fromEntries(
    [...roster].map(([memberId, definition]) => [memberId, definition.hp]),
  );
  let heroHp = hero.hp;
  let coreHp = run.core.hp;
  let roomId: string | null = null;
  let poison: { turns: number; damage: number; sourceId: string } | null = null;
  let netSource: string | null = null;
  let heroNormalAttackUsed = false;
  const monsterAttackUsed = new Set<string>();
  const events: BattleEvent[] = [];
  const snapshot = (): BattleSnapshot => ({ heroHp, coreHp, monsterHp: { ...monsterHp }, roomId });
  const initial = snapshot();

  function emit(eventKind: BattleEvent['kind'], message: string, detail: EventDetail = {}): void {
    events.push({ id: `${id}:event:${events.length + 1}`, kind: eventKind, message, ...detail, snapshot: snapshot() });
  }

  function hurtHero(damage: number, sourceId: string, reason: string): void {
    const amount = Math.min(heroHp, damage);
    heroHp -= amount;
    emit('damage', `${hero.name} takes ${amount} damage (${reason}).`, { sourceId, targetId: hero.id, amount });
    if (heroHp === 0) emit('ko', `${hero.name} is defeated.`, { sourceId, targetId: hero.id });
  }

  function hurtDefender(targetId: string, damage: number, reason: string): void {
    const lord = targetId === CONTENT.lord.id;
    const hp = lord ? coreHp : monsterHp[targetId]!;
    const amount = Math.min(hp, damage);
    const name = lord ? CONTENT.lord.name : roster.get(targetId)!.name;
    if (lord) coreHp -= amount;
    else monsterHp[targetId] = hp - amount;
    emit('damage', `${name} takes ${amount} damage (${reason}).`, { sourceId: hero.id, targetId, amount });
    if (hp - amount === 0) emit('ko', `${name} is defeated.`, { sourceId: hero.id, targetId });
  }

  function directEntryDamage(base: number, sourceId: string, sourceName: string): void {
    const modifier = personality.entryDamageModifier ?? 0;
    const amount = Math.max(0, entryDamage(run, base) + modifier);
    const reason = modifier
      ? `${sourceName}, ${personality.name} ${modifier > 0 ? '+' : ''}${modifier} entry damage`
      : sourceName;
    emit('trap', reason, { sourceId, targetId: hero.id, amount });
    hurtHero(amount, sourceId, reason);
  }

  function applyPoison(damage: number, turns: number, sourceId: string, sourceName: string): void {
    damage = poisonDamage(run, damage);
    poison = { damage, turns: Math.max(turns, poison?.turns ?? 0), sourceId };
    emit('status', `${sourceName} applies poison: ${damage} damage for ${poison.turns} hero turns.`,
      { sourceId, targetId: hero.id, amount: damage });
  }

  function heroTurn(targetId: string): void {
    if (poison) {
      const effect = poison;
      hurtHero(effect.damage, effect.sourceId, 'poison');
      effect.turns -= 1;
      if (effect.turns === 0) poison = null;
      if (heroHp === 0) return;
    }
    if (netSource) {
      emit('status', `${hero.name} loses a normal attack to a net.`, { sourceId: netSource, targetId: hero.id });
      netSource = null;
      return;
    }
    const name = targetId === CONTENT.lord.id ? CONTENT.lord.name : roster.get(targetId)!.name;
    const defense = targetId === CONTENT.lord.id ? CONTENT.lord.defense : roster.get(targetId)!.defense;
    let attack = hero.attack;
    const modifiers: string[] = [];
    if (heroClass.lowHealthAttackBonus !== undefined && heroClass.lowHealthThreshold !== undefined
        && heroHp <= hero.maxHp * heroClass.lowHealthThreshold) {
      attack += heroClass.lowHealthAttackBonus;
      modifiers.push(`${heroClass.name} low-health +${heroClass.lowHealthAttackBonus} ATK`);
    }
    if (!heroNormalAttackUsed && personality.firstNormalAttackModifier !== undefined) {
      attack = Math.max(1, attack + personality.firstNormalAttackModifier);
      modifiers.push(`${personality.name} ${personality.firstNormalAttackModifier} ATK`);
    }
    heroNormalAttackUsed = true;
    const penetration = heroClass.armorPenetration ?? 0;
    if (penetration > 0) modifiers.push(`${heroClass.name} ${penetration} defense penetration`);
    const amount = Math.max(1, attack - Math.max(0, defense - penetration));
    const reason = modifiers.length ? modifiers.join('; ') : 'normal attack';
    emit('attack', `${hero.name} attacks ${name} (${reason}).`, { sourceId: hero.id, targetId, amount });
    hurtDefender(targetId, amount, reason);
  }

  function monsterAttack(memberId: string, supportBonus: number): void {
    const member = roster.get(memberId)!;
    let attack = member.attack + supportBonus;
    const modifiers: string[] = [];
    if (supportBonus > 0) modifiers.push(`Blacksmith +${supportBonus} ATK`);
    const firstAttack = !monsterAttackUsed.has(memberId);
    if (firstAttack && personality.id === 'GREEDY' && member.firstAttackBonusVsGreedy) {
      attack += member.firstAttackBonusVsGreedy;
      modifiers.push(`Greedy opening +${member.firstAttackBonusVsGreedy} ATK`);
    }
    const amount = Math.max(1, attack - hero.defense);
    const reason = modifiers.length ? modifiers.join('; ') : 'normal attack';
    emit('attack', `${member.name} attacks ${hero.name} (${reason}).`, { sourceId: memberId, targetId: hero.id, amount });
    hurtHero(amount, memberId, reason);
    monsterAttackUsed.add(memberId);
    if (heroHp > 0 && firstAttack && member.firstAttackPoison) {
      applyPoison(member.firstAttackPoison.damage, member.firstAttackPoison.turns, memberId, member.name);
    }
  }

  function enterRoom(currentRoomId: string, name: string): void {
    roomId = currentRoomId;
    emit('entry', `${hero.name} enters ${name}.`, { sourceId: hero.id, targetId: currentRoomId });
  }

  function leaveRoom(name: string): void {
    const previous = roomId!;
    roomId = null;
    emit('exit', `${hero.name} leaves ${name}.`, { sourceId: hero.id, targetId: previous });
  }

  function timeout(): void {
    emit('timeout', `${hero.name} retreats after ${CONTENT.rules.maxRoundsPerRoom} rounds (combat bound reached).`,
      { sourceId: hero.id });
  }

  let outcome: BattleSession['outcome'] | undefined;
  for (const room of paths) {
    enterRoom(room.id, room.definition.name);
    if (room.definition.entryDamage !== undefined) {
      directEntryDamage(room.definition.entryDamage, room.id, room.definition.name);
    }
    if (heroHp === 0) { outcome = 'win'; break; }

    if (room.trapId) {
      const trap = CONTENT.traps.find(entry => entry.id === room.trapId)!;
      const effect = trap.effect;
      // A trap instance fires at most once: its room is entered once per encounter.
      const sourceId = `${room.id}:trap:${trap.id}`;
      switch (effect.kind) {
        case 'damage':
          directEntryDamage(effect.damage, sourceId, trap.name);
          break;
        case 'poison':
          emit('trap', `${trap.name} activates.`, { sourceId, targetId: hero.id });
          applyPoison(effect.damage, effect.turns, sourceId, trap.name);
          break;
        case 'skip-turn':
          emit('trap', `${trap.name} activates.`, { sourceId, targetId: hero.id });
          netSource = sourceId;
          emit('status', `${trap.name} will prevent the next normal hero attack.`, { sourceId, targetId: hero.id });
          break;
      }
    }
    if (heroHp === 0) { outcome = 'win'; break; }

    const occupants = run.roster.filter(member => room.occupantIds.includes(member.id)).map(member => member.id);
    const alive = () => occupants.filter(memberId => monsterHp[memberId]! > 0);
    const supportBonus = supports.filter(support => support.attachedPathId === room.id)
      .reduce((sum, support) => sum + (support.definition.occupantAttackBonus ?? 0), 0);
    for (let rounds = 0; alive().length > 0 && rounds < CONTENT.rules.maxRoundsPerRoom; rounds += 1) {
      for (const memberId of alive()) {
        monsterAttack(memberId, supportBonus);
        if (heroHp === 0) break;
      }
      if (heroHp === 0) break;
      heroTurn(alive()[0]!);
      if (heroHp === 0) break;
    }
    if (heroHp === 0) { outcome = 'win'; break; }
    if (alive().length > 0) { timeout(); outcome = 'retreat'; break; }
    leaveRoom(room.definition.name);
  }

  if (!outcome) {
    enterRoom(CONTENT.lord.id, CONTENT.lord.name + "'s chamber");
    for (let rounds = 0; rounds < CONTENT.rules.maxRoundsPerRoom && coreHp > 0 && heroHp > 0; rounds += 1) {
      const amount = Math.max(1, lordAttack(run) - hero.defense);
      emit('attack', `${CONTENT.lord.name} attacks ${hero.name}.`, { sourceId: CONTENT.lord.id, targetId: hero.id, amount });
      hurtHero(amount, CONTENT.lord.id, 'normal attack');
      if (heroHp > 0) heroTurn(CONTENT.lord.id);
    }
    if (heroHp === 0) outcome = 'win';
    else if (coreHp === 0) outcome = 'loss';
    else { timeout(); outcome = 'retreat'; }
  }

  // Provisional contract treats a bounded retreat as a successful dungeon defense.
  const reward = outcome === 'loss' ? 0 : battleReward(run, kind);
  if (reward > 0) {
    emit('reward', `Earned ${reward} gold after ${outcome === 'retreat' ? 'hero retreat' : 'hero defeat'}.`,
      { sourceId: hero.id, targetId: CONTENT.lord.id, amount: reward });
  }
  // A snapshot at the final event shows actual battle damage. Ordinary monsters recover
  // implicitly in the next encounter, since only the roster (not monster HP) persists.
  emit('settlement', outcome === 'loss'
    ? 'Core destroyed. Encounter lost.'
    : outcome === 'retreat'
      ? 'Hero retreated at the round limit. Dungeon survives.'
      : 'Hero defeated. Dungeon survives.');
  return { id, hero, kind, cursor: 0, initial, events, outcome, reward };
}

export function beginBattle(
  run: RunState,
  hero?: Hero,
  kind: BattleKind = 'regular',
): CombatResult {
  if (run.phase !== 'planning') throw new Error('Battle may begin only during planning.');
  if (!positive(run.core.hp) || !positive(run.core.maxHp) || run.core.hp > run.core.maxHp || !natural(run.gold)) {
    throw new Error('Invalid core or treasury.');
  }
  if (kind !== 'regular' && kind !== 'elite' && kind !== 'champion') throw new Error('Unknown battle kind.');
  const selectedHero = hero ?? generateHero(run.seed, run.incident, kind === 'elite');
  assertHero(run, selectedHero);
  const battle = simulateBattle(run, selectedHero, kind);
  return {
    run: {
      ...run, phase: 'combat', battleId: battle.id, core: { ...run.core }, roomOffer: [...run.roomOffer],
      rooms: run.rooms.map(room => ({ ...room, occupantIds: [...room.occupantIds] })),
      roster: run.roster.map(member => ({ ...member })),
      upgradeIds: [...(run.upgradeIds ?? [])],
    },
    battle,
  };
}

/** Playback is pure and clock-independent: only consuming the final event settles the run. */
export function advanceBattle(run: RunState, battle: BattleSession, steps = 1): CombatResult {
  if (!positive(steps)) throw new Error('Battle steps must be a positive integer.');
  if (!natural(battle.cursor) || battle.cursor > battle.events.length) throw new Error('Invalid battle cursor.');
  const last = battle.events[battle.events.length - 1];
  if (last?.kind !== 'settlement') throw new Error('Invalid battle timeline.');
  if (run.battleId !== battle.id) throw new Error('No matching active or completed battle.');
  if (run.phase === 'settled' || run.phase === 'lost') {
    // Verify the completed session against the historical pre-battle state, never re-grant.
    const previous: RunState = {
      ...run, gold: run.gold - battle.reward, core: { ...run.core, hp: battle.initial.coreHp },
    };
    if (battle.cursor === battle.events.length && battle.id === battleId(previous, battle.hero, battle.kind)
        && run.core.hp === last.snapshot.coreHp && (run.phase === 'lost') === (battle.outcome === 'loss')) {
      return { run, battle };
    }
    throw new Error('Battle has already settled or does not match this run.');
  }
  if (run.phase !== 'combat' || battle.id !== battleId(run, battle.hero, battle.kind)
      || battle.cursor === battle.events.length) {
    throw new Error('No matching active battle.');
  }
  const cursor = Math.min(battle.cursor + steps, battle.events.length);
  const advanced = { ...battle, cursor };
  if (cursor < battle.events.length) return { run, battle: advanced };
  return {
    run: {
      ...run,
      phase: battle.outcome === 'loss' ? 'lost' : 'settled',
      gold: run.gold + battle.reward,
      upgradeIds: [...(run.upgradeIds ?? [])],
      core: { ...run.core, hp: last.snapshot.coreHp },
    },
    battle: advanced,
  };
}
