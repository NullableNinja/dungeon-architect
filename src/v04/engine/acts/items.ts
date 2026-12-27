// C3 (docs/90): every card and beat, triggered by state, never by a one-off event, so each fires once (its id goes into
// `acts.seen`) and a reload never repeats or loses one. Lazy: only the acts layer (and tests) import this module.
import type { CompanyState } from '../company';
import { hirePosted } from '../intro/progress';
import { ACT_GATES, actSeen, type ActNo, type ActsState } from './state';
import { actsOf, dungeonsCleared, heroCount, ladderBest, raidsFinished } from './sync';

const geared = (c: CompanyState) => Object.values(c.rivalLadder?.heroes ?? {}).some(h => Object.keys(h?.gear ?? {}).length > 0);
/** Act 1's Mixer beat: the first Mixer hire, posted in the walkthrough's Dungeon 1 or not (the lead: tour-skippers too). */
const mixerHired = (c: CompanyState) => hirePosted(c) || (c.stats?.hires ?? 0) > 0;

/** One card or beat: `id` (`a2.intro`, `a2:3`), its act, and whether it is due by the state alone. */
export interface ActItem { id: string; act: ActNo; kind: 'intro' | 'outro' | 'beat'; beat?: number; event: string; when: (c: CompanyState, s: ActsState) => boolean }
const seen = (id: string) => (_c: CompanyState, s: ActsState) => actSeen(s, id);
const beat = (act: ActNo, i: number, event: string, when: ActItem['when']): ActItem => ({ id: `a${act}:${i}`, act, kind: 'beat', beat: i, event, when });
/**
 * Every card and beat, in the order they play. The events are acts.json's (the content test checks the list against it):
 * a card plays when its act has begun (an outro once its act has closed), a beat as soon as its trigger holds.
 */
export const ACT_ITEMS: readonly ActItem[] = [
  { id: 'a1.intro', act: 1, kind: 'intro', event: 'intro', when: () => true },
  beat(1, 0, 'defense_briefed', seen('a1.intro')),
  beat(1, 1, 'raid_filed', c => raidsFinished(c) >= 1),
  beat(1, 2, 'mixer_hire_posted', c => mixerHired(c)),
  beat(1, 3, 'might_trained', c => (c.attributes?.might ?? 0) >= 1),
  beat(1, 4, 'hq_dungeon_cleared', c => dungeonsCleared(c) >= 2),
  beat(1, 5, 'hq_dungeon_cleared', c => dungeonsCleared(c) >= ACT_GATES.dungeonsCleared),
  { id: 'a1.outro', act: 1, kind: 'outro', event: 'outro', when: (_c, s) => s.act > 1 },
  { id: 'a2.intro', act: 2, kind: 'intro', event: 'intro', when: seen('a1.outro') },
  beat(2, 0, 'acquisition_filed', seen('a2.intro')),
  beat(2, 1, 'first_hero_hired', c => heroCount(c) > 0),
  beat(2, 2, 'hero_loadout_changed', c => geared(c)),
  beat(2, 3, 'field_report_filed', c => ladderBest(c) >= 1),
  beat(2, 4, 'rival_ceo_cleared', c => ladderBest(c) >= ACT_GATES.ladderBest),
  { id: 'a2.outro', act: 2, kind: 'outro', event: 'outro', when: (_c, s) => s.act > 2 },
  beat(2, 5, 'acquisition_reviewed', seen('a2.outro')),
  { id: 'a3.intro', act: 3, kind: 'intro', event: 'intro', when: seen('a2:5') },
  beat(3, 0, 'joint_operations_opened', seen('a3.intro')),
  beat(3, 1, 'joint_defense_filed', (_c, s) => !!s.joint?.defense),
  beat(3, 2, 'joint_trip_filed', (_c, s) => !!s.joint?.trip),
  beat(3, 3, 'hero_cap_raised', (c, s) => dungeonsCleared(c) > (s.at?.deepest ?? Infinity)),
  beat(3, 4, 'dungeon_cap_raised', (c, s) => Math.floor(ladderBest(c) / 10) > Math.floor((s.at?.ladder ?? Infinity) / 10)),
  beat(3, 5, 'both_assignments_filed', (_c, s) => !!s.joint?.defense && !!s.joint?.trip),
  { id: 'a3.outro', act: 3, kind: 'outro', event: 'outro', when: seen('a3:5') },
];
/** Beats that wait for their own act's outro card, so closing the act must not drop them. */
const AFTER_OUTRO = new Set(['a2:5']);


/**
 * Bring `seen` up to date with the act (pure, idempotent; `actsDue` and `markActs` apply it, so the first card or beat
 * shown saves it). A migrated save: every earlier act's items and the current act's beats that already happened (bar
 * its opening beat) count as seen. A live act change: the closed act's beats that never happened drop (each belongs to its
 * act only), except a beat that waits for that act's outro.
 */
export function actsTidy(c: CompanyState, s: ActsState): ActsState {
  if (s.tidied === s.act && !s.migrated) return s;
  const out = new Set(s.seen ?? []);
  for (const it of ACT_ITEMS) {
    if (actSeen(s, it.id)) continue;
    if (s.migrated) {
      if (it.act < s.act || (it.act === s.act && it.kind === 'beat' && it.beat !== 0 && it.when(c, s))) out.add(it.id);
    } else if (it.act < s.act && it.kind === 'beat' && !AFTER_OUTRO.has(it.id) && !it.when(c, s)) out.add(it.id);
  }
  const { migrated: _m, ...rest } = s;
  return { ...rest, seen: [...out], tidied: s.act };
}

/** The card or beat to show now (one at a time, in play order), or null. The layer also waits while anything is busy. */
export function actsDue(c: CompanyState): ActItem | null {
  const s0 = actsOf(c);
  if (!s0) return null;
  const s = actsTidy(c, s0);
  for (const it of ACT_ITEMS) if (it.act <= s.act && !actSeen(s, it.id) && it.when(c, s)) return it;
  return null;
}

/** Record a card or beat as shown (idempotent; saves the tidied slice too). */
export function markActs(c: CompanyState, id: string): CompanyState {
  const s0 = actsOf(c);
  if (!s0) return c;
  const s = actsTidy(c, s0);
  if (actSeen(s, id) && s === s0) return c;
  return { ...c, acts: { ...s, seen: actSeen(s, id) ? s.seen : [...(s.seen ?? []), id] } };
}
