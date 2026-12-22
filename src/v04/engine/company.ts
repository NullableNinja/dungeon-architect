import { STARTER_MONSTERS } from './data';
import type { CardEffect, CoreId, ItemInstance, MonsterId, MonsterInstance, SubId } from './types';
import type { BattleResult } from './battle';

export interface ShiftEarnings { gold: number; souls: number; xp: number; items: string[]; kills: number; waves: number }
export interface ShiftState {
  seed: string; floor: number; wave: number;
  stage: 'battle' | 'pick' | 'won' | 'lost';
  cardIds: string[]; cards: CardEffect[];
  crewHp: Record<string, number>; revivesLeft: number;
  battle: BattleResult | null; offer: string[] | null;
  earned: ShiftEarnings;
  /** What the last resolved wave paid, for the result toast. */
  lastReward: { gold: number; souls: number; xp: number; item?: string; floorClear?: boolean } | null;
}

export interface CompanyState {
  version: 1;
  seed: string;
  gold: number;
  souls: number;
  rank: number;
  attributes: Record<CoreId, number>;
  soulLevels: Record<SubId, number>;
  monsters: MonsterInstance[];
  /** Monster uids in battle order (front first). */
  lineup: string[];
  inventory: ItemInstance[];
  /** Highest floor the player may start; bestCleared is the deepest floor cleared. */
  floor: { unlocked: number; bestCleared: number };
  tavern: { candidates: MonsterId[]; refresh: number };
  nextUid: number;
  counters: { shifts: number; waves: number; kills: number; promotions: number };
  shift: ShiftState | null;
}

export function newCompany(seed: string): CompanyState {
  const monsters: MonsterInstance[] = STARTER_MONSTERS.map((type, i) => ({ uid: `m:${i + 1}`, type, level: 1, xp: 0, gear: {} }));
  return {
    version: 1, seed, gold: 0, souls: 0, rank: 1,
    attributes: { might: 0, grit: 0, hustle: 0, luck: 0, sorcery: 0 },
    soulLevels: { atk: 0, critdmg: 0, hp: 0, def: 0, spd: 0, dodge: 0, crit: 0, goldfind: 0, mag: 0, res: 0 },
    monsters, lineup: monsters.map(m => m.uid), inventory: [],
    floor: { unlocked: 1, bestCleared: 0 },
    tavern: { candidates: ['skeleton_clerk', 'goblin_grunt', 'slime_intern'], refresh: 0 },
    nextUid: monsters.length + 1,
    counters: { shifts: 0, waves: 0, kills: 0, promotions: 0 },
    shift: null,
  };
}
