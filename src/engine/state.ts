import { CONTENT } from './content';
import { createRng, type SeededRng } from './rng';

export interface RoomInstance {
  id: string;
  definitionId: string;
  occupantIds: string[];
  trapId?: string;
  attachedPathId?: string;
}

export interface RosterMember {
  id: string;
  definitionId: string;
}

export type RunPhase = 'starter' | 'planning' | 'combat' | 'settled' | 'lost';

export interface RunBonuses { gold:number; coreHp:number; guardHp:number; lordAttack:number; trapDamage:number }
export const NO_BONUSES:RunBonuses={gold:0,coreHp:0,guardHp:0,lordAttack:0,trapDamage:0};
export function validateBonuses(b:RunBonuses,extended=false):RunBonuses {
  const limits:RunBonuses=extended?{gold:70,coreHp:120,guardHp:40,lordAttack:30,trapDamage:20}:{gold:30,coreHp:45,guardHp:15,lordAttack:10,trapDamage:10};
  if(!b||typeof b!=='object'||Object.keys(b).length!==5||!Object.keys(limits).every(key=>{
    const k=key as keyof RunBonuses;return Number.isSafeInteger(b[k])&&b[k]>=0&&b[k]<=limits[k];
  }))throw new Error('Invalid expedition bonuses.');
  return {...b};
}
export interface RunState {
  companyBonuses?:RunBonuses;
  contractTier?:number;
  seed: string;
  version: 1;
  incident: number;
  shift: number;
  gold: number;
  core: { hp: number; maxHp: number };
  roomOffer: string[];
  rooms: RoomInstance[];
  roster: RosterMember[];
  phase: RunPhase;
  /** Acquired upgrades (optional for compatibility with older run fixtures). */
  upgradeIds?: string[];
  /** Selected battle identity, retained through settlement to reject mismatched sessions. */
  battleId?: string;
  nextRoomId: number;
  nextRosterId: number;
}

export interface Hero {
  id: string;
  name: string;
  classId: string;
  personalityId: string;
  level: number;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
}

/** New initial state only — starter room selection and roster recruitment are not yet applied. */
export function createRun(seed: string): RunState {
  const roomOffer = CONTENT.rooms.filter(room => room.kind === 'path').map(room => room.id);
  const rng = createRng(seed, 'starter-room-order');
  for (let i = roomOffer.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng.nextFloat() * (i + 1));
    const selected = roomOffer[j]!;
    roomOffer[j] = roomOffer[i]!;
    roomOffer[i] = selected;
  }
  return {
    seed, version: CONTENT.version, incident: 1, shift: 1,
    gold: CONTENT.rules.startGold,
    core: { hp: CONTENT.lord.hp, maxHp: CONTENT.lord.hp },
    roomOffer, rooms: [], roster: [], upgradeIds: [],
    phase: 'starter', nextRoomId: 1, nextRosterId: 1,
  };
}

function pick<T>(entries: readonly T[], rng: SeededRng): T {
  if (entries.length === 0) throw new Error('Cannot sample empty content pool');
  return entries[Math.floor(rng.nextFloat() * entries.length)]!;
}

/** Generate exactly one hero identity per seed/incident. Incident director will select elite flags. */
export function generateHero(seed: string, incident: number, elite = false): Hero {
  if (!Number.isInteger(incident) || incident < 1 || incident > CONTENT.rules.incidentCount) {
    throw new RangeError(`Incident must be an integer from 1 to ${CONTENT.rules.incidentCount}`);
  }
  const champion = incident === CONTENT.rules.incidentCount;
  const heroClass = champion
    ? CONTENT.classes.find(entry => entry.id === CONTENT.champion.classId)!
    : pick(CONTENT.classes, createRng(seed, `hero-class:${incident}`));
  const personality = champion
    ? CONTENT.personalities.find(entry => entry.id === CONTENT.champion.personalityId)!
    : pick(CONTENT.personalities, createRng(seed, `hero-personality:${incident}`));
  const cosmetics = createRng(seed, `hero-cosmetics:${incident}`);
  const first = pick(CONTENT.firstNames, cosmetics);
  const surname = pick(personality.surnames, cosmetics);
  const name = champion ? CONTENT.champion.name : cosmetics.nextFloat() < 0.15
    ? first : `${heroClass.title} ${first} ${surname}`;
  const level = champion ? CONTENT.champion.level : 1 + Math.floor((incident - 1) / CONTENT.rules.incidentsPerShift);
  const threat = CONTENT.rules.threat;
  const maxHp = heroClass.hp + (level - 1) * threat.hpPerLevel
    + (champion ? CONTENT.champion.hpBonus : elite ? threat.eliteHp : 0);
  const attack = heroClass.attack + (level - 1) * threat.attackPerLevel
    + (champion ? CONTENT.champion.attackBonus : elite ? threat.eliteAttack : 0);
  return {
    id: `hero:${seed.length}:${seed}:${incident}`, name, classId: heroClass.id,
    personalityId: personality.id, level, hp: maxHp, maxHp, attack, defense: heroClass.defense,
  };
}
