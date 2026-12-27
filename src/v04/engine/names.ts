import { createRng } from '../../engine/rng';
import { CONTENT, parseContentFile } from './content';
import { pickMonsterLook } from './monsterLooks';
import { featureOn } from './features'; // names2
import { monsterName2 } from './names2'; // names2
import { SESSION_LINES } from './lineBag'; // v1.0 W7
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

const files = import.meta.glob('../content/{names,staff}.json', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
const okString = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
/** ChatGPT's name catalogue (src/v04/content/names.json) when valid, else the placeholders above. */
export const EMPLOYEE_NAMES: string[] = (() => {
  const data = parseContentFile(files['../content/names.json']) as { monsterFirstNames?: unknown } | undefined;
  const list = Array.isArray(data?.monsterFirstNames) ? data!.monsterFirstNames.filter(n => okString(n, 16)) as string[] : [];
  return list.length >= 20 ? [...new Set(list)] : MONSTER_NAMES;
})();
/** ChatGPT's office-staff quips (src/v04/content/staff.json), keyed by staff look id. */
export const STAFF_LINES: Record<string, string[]> = (() => {
  const data = parseContentFile(files['../content/staff.json']) as Record<string, { lines?: unknown }> | undefined;
  const out: Record<string, string[]> = {};
  if (data && typeof data === 'object') for (const [id, v] of Object.entries(data)) {
    const lines = Array.isArray(v?.lines) ? v.lines.filter(l => okString(l, 90)) as string[] : [];
    if (lines.length) out[id] = lines;
  }
  return out;
})();
/**
 * A stable quip for a staff member in a given spot (same spot, same line).
 * v1.0 W7 (R-020, DANA-05): a key with an occasion after `#` ("stations#<company>:<dungeon>:<raid>:<raids>", "memo#<raid seed>:<turn>") is one
 * occasion of a spot that recurs: each new occasion takes the next line of that staff member's own no-repeat rotation
 * for this session (lineBag's SESSION_LINES), and the same occasion keeps its line on every render.
 */
export function staffQuip(id: string, key: string): string | undefined {
  const lines = STAFF_LINES[id];
  if (!lines?.length) return undefined;
  const hash = key.indexOf('#');
  if (hash >= 0) return SESSION_LINES.pick(`staff:${id}:${key.slice(0, hash)}`, lines, key);
  return lines[Math.floor(createRng(key, 'staff-quip').nextFloat() * lines.length)];
}

export interface MonsterIdentity { name: string; look: string; personality: string }

/** A recruit's identity, decided once when they appear in the tavern and kept for life. */
export function rollIdentity(type: MonsterId, key: string): MonsterIdentity {
  const rng = createRng(key, 'monster-identity');
  const name = EMPLOYEE_NAMES[Math.floor(rng.nextFloat() * EMPLOYEE_NAMES.length)]!;
  const personalities = CONTENT.adventurers.personalities;
  const personality = personalities.length ? personalities[Math.floor(rng.nextFloat() * personalities.length)]!.id : '';
  // names2: a species-flavoured name on its own stream (the personality and look rolls above are unchanged).
  return { name: featureOn('names2') ? monsterName2(type, key) : name, look: pickMonsterLook(type, key), personality };
}
