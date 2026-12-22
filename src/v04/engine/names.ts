import { createRng } from '../../engine/rng';
import { CONTENT } from './content';
import { pickMonsterLook } from './monsterLooks';
import type { MonsterId } from './types';

/**
 * Placeholder employee first names (Claude) until ChatGPT's name catalogue lands (see the v0.5 handoff doc).
 * Goofy, original, PG.
 */
export const MONSTER_NAMES = [
  'Grubnik', 'Sludgeworth', 'Mabel', 'Thornton', 'Pip', 'Gristle', 'Dorothy', 'Krag', 'Wobbles', 'Bartholomew', 'Nettle', 'Snivel',
  'Agatha', 'Clunk', 'Fennimore', 'Gloop', 'Hortense', 'Ichabod', 'Jinx', 'Klaus', 'Lurch', 'Marjorie', 'Nubbin', 'Ogden',
  'Prudence', 'Quibble', 'Rumbold', 'Sprocket', 'Tibbs', 'Ursula', 'Velma', 'Wendell', 'Yorrick', 'Zelda', 'Bogsworth', 'Crumpet',
  'Dregs', 'Edna', 'Fizzwick', 'Gordo', 'Hilda', 'Igor', 'Juniper', 'Knuckles', 'Lettuce', 'Mortimer', 'Noodle', 'Olga',
  'Percival', 'Rusty', 'Spud', 'Trudy', 'Umbridge', 'Vex', 'Wilma', 'Yarnell', 'Zog', 'Brenda', 'Cuthbert', 'Doris',
];

export interface MonsterIdentity { name: string; look: string; personality: string }

/** A recruit's identity, decided once when they appear in the tavern and kept for life. */
export function rollIdentity(type: MonsterId, key: string): MonsterIdentity {
  const rng = createRng(key, 'monster-identity');
  const name = MONSTER_NAMES[Math.floor(rng.nextFloat() * MONSTER_NAMES.length)]!;
  const personalities = CONTENT.adventurers.personalities;
  const personality = personalities.length ? personalities[Math.floor(rng.nextFloat() * personalities.length)]!.id : '';
  return { name, look: pickMonsterLook(type, key), personality };
}
