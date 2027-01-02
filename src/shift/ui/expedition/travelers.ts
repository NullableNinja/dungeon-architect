/**
 * K1, M2 Expedition shell: who can travel, and the jobs in words (docs/103 M2.6, M2.11). Travelers are procedural
 * recruits: a production hero class and a generated role title, never a named character (no canon until the narrative
 * author is approved). Level comes from the shared roster in M5; until then every recruit is level 1 and grows through
 * job mastery (the engine's rank bonus), which is what H1's balance targets assume.
 */
import { JOBS, MASTERY } from '../../../expedition/engine/content';
import { masteryRank, type ExpeditionProfile } from '../../../expedition/engine/save';
import type { TravelerDef } from '../../../expedition/engine/types';
import { kindName } from '../names';

export interface Recruit extends TravelerDef { title: string }
const TITLES: Record<string, readonly string[]> = {
  knight: ['Night Shift Guard', 'Parking Warden', 'Lobby Sentinel'],
  rogue: ['Courier', 'Mailroom Runner', 'Stockroom Scout'],
  mage: ['Junior Analyst', 'Server Whisperer', 'Intern of Sparks'],
  cleric: ['First-Aid Officer', 'Break-Room Chaplain', 'Wellness Lead'],
};
/** A deterministic role title for a recruit (the same recruit keeps its title). */
const titleFor = (classId: string, seed: number): string => { const t = TITLES[classId] ?? ['Recruit']; return t[seed % t.length]!; };
/** The recruits on offer (M2: one of each starting class). */
export const RECRUITS: readonly Recruit[] = (['knight', 'rogue', 'mage', 'cleric'] as const).map((classId, i) => ({ id: `recruit-${classId}`, classId, level: 1, title: titleFor(classId, i) }));
export const recruitName = (r: Pick<Recruit, 'classId' | 'title'>): string => `${kindName(r.classId)} · ${r.title}`;

/** The four jobs in words (the engine keeps ids and numbers). */
export const JOB_TEXT: Record<string, { name: string; line: string }> = {
  vanguard: { name: 'Vanguard', line: 'Tough: more HP and defence' },
  duelist: { name: 'Duelist', line: 'Sharp: more attack and critical hits' },
  stormcaller: { name: 'Stormcaller', line: 'Opens with lightning' },
  warden: { name: 'Warden', line: 'Hits back when struck' },
};
export const JOB_IDS = Object.keys(JOBS);
export const jobName = (id: string): string => JOB_TEXT[id]?.name ?? id;

/** Mastery for the prep card: the rank, and XP toward the next rank ([have, need]; need 0 at the cap). */
export function mastery(p: ExpeditionProfile, traveler: string, job: string): { rank: number; have: number; need: number } {
  const rank = masteryRank(p, traveler, job), xp = p.mastery[`${traveler}:${job}`] ?? 0;
  return rank >= MASTERY.maxRank ? { rank, have: 0, need: 0 } : { rank, have: xp - rank * MASTERY.xpPerRank, need: MASTERY.xpPerRank };
}

/** Mastery for the prep card from the shared roster (M5: a hero's job mastery lives on the roster; same ranks). */
export function heroMastery(masteryXp: number): { rank: number; have: number; need: number } {
  const rank = Math.min(MASTERY.maxRank, Math.floor(masteryXp / MASTERY.xpPerRank));
  return rank >= MASTERY.maxRank ? { rank, have: 0, need: 0 } : { rank, have: masteryXp - rank * MASTERY.xpPerRank, need: MASTERY.xpPerRank };
}
