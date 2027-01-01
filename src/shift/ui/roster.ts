/**
 * K1, M1 shell: the prep screen's starter roster. Production monster kinds (their puppets and art come with S5's stage);
 * each one's level comes from the XP it has banked in the profile (`levelFromXp`). Max HP follows the engine's own rule
 * for a recruit (60 + 12 per level), so a crew member and a camp recruit of one level are equal.
 */
import { levelFromXp, type ShiftProfile } from '../engine/save';
import type { CrewMember } from '../engine/types';
import { kindName } from './names';
import { crewMaxHp } from '../combat';

export interface StarterMonster { kind: string; name: string; role: string }
const ROLES: readonly (readonly [string, string])[] = [
  ['goblin_grunt', 'Front line'], ['slime_intern', 'Soaks hits'], ['imp_marketing', 'Burns from range'],
  ['skeleton_clerk', 'Steady damage'], ['goblin_shaman', 'Heals the crew'],
];
/** The starter roster (ids are production monster kinds; names from ./names, the one name source; roles are copy). */
export const STARTERS: readonly StarterMonster[] = ROLES.map(([kind, role]) => ({ kind, name: kindName(kind), role }));
export const starter = (kind: string): StarterMonster => STARTERS.find(s => s.kind === kind) ?? { kind, name: kindName(kind), role: '' };
export const levelOf = (p: ShiftProfile, kind: string): number => levelFromXp(p.xp[kind] ?? 0);
export const maxHpAt = (level: number): number => 60 + level * 12;
/** XP banked toward the next level (for the prep card's bar): [have, need] within the current level. */
export function xpToNext(p: ShiftProfile, kind: string): [number, number] {
  const xp = p.xp[kind] ?? 0, l = levelFromXp(xp);
  const floor = 10 * (l * (l - 1)) / 2, ceil = 10 * (l * (l + 1)) / 2;
  return [xp - floor, ceil - floor];
}
/** The crew a shift starts with: the commander first, then the companions, at their banked levels. */
export function crewFor(p: ShiftProfile, commander: string, companions: readonly string[]): Omit<CrewMember, 'hp' | 'energy'>[] {
  return [commander, ...companions].map((kind, i) => { const level = levelOf(p, kind); return { id: `c${i}`, kind, level, maxHp: crewMaxHp(kind, level) }; });
}
