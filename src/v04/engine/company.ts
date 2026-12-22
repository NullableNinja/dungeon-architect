import { STARTER_MONSTERS } from './data';
import type { CoreId, ItemInstance, MonsterId, MonsterInstance, SubId } from './types';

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
  };
}
