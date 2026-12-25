// Competitor Analysis v2, phase P5 (docs/58 §3, §8, §16): the campaign of eight rival firms. Each chapter is one rival:
// its two premises (biomes) by day half, a small stat leaning, two elites with a trait each, a CEO who fights in two
// phases (chained `simulateBattle` calls; the battle engine is unchanged) under a boardroom rule, five signature
// events, four story beats and three dossier stars. The copy and the art stand-ins are data
// (src/v04/content/siteVisit/siteVisitRivals.json, drafts for the narrative owner); the rules are here. Pure, no rng.
import data from '../content/siteVisit/siteVisitRivals.json';
import { MONSTERS } from './data';
import type { ClassId, MonsterId } from './types';

import { RULE_IDS, type RuleId } from './siteVisitIndex';
export { RULE_IDS, type RuleId };
export type StarRule = 'no_red_tape' | 'evolved' | 'paperwork_pair' | 'rich' | 'four_actives' | 'bard' | 'healthy' | 'lean';
export interface PhaseSpec { name: string; special: string; hint: string }
export interface EliteSpec { day?: number; name: string; type: MonsterId; trait: string; special: string; traitText: string;
  /** The elite's own line on its intro card and in the notes (copy; the mode's shared elite lines when absent). */
  intro?: string }
/** A CEO's extra lines (copy): the day-30 phase card, the Overtime Acting CEO's phase card, and the CEO's word when the agent is sent home. */
export interface CeoLines { phase2?: string; phase3?: string; victory?: string }
export interface CeoSpec {
  /** `art` is the roster stand-in drawn until the CEO art lands (docs/58 §15 AV-6); `stats` the stat block it fights on. */
  name: string; title: string; art: MonsterId; stats: MonsterId; quote: string; exit: string; lines?: CeoLines;
  phases: readonly [PhaseSpec, PhaseSpec]; rule: { id: RuleId; name: string; text: string }; aide: MonsterId; aides?: readonly MonsterId[];
}
/** The leaning: replaces the matching VISIT numbers for this rival's visit (docs/58 §3.1 "the sim's lean"). */
export interface RivalTune { enemyHp?: number; enemyHit?: number; dayGrowth?: number; elite?: { hp: number; hit: number }; boss?: { hp: number; hit: number }; ambush?: { hp: number; hit: number } }
export interface Rival {
  id: string; chapter: number; name: string; short: string; trade: string; line: string; personality: string; accent: string;
  /** The dossier sheet's paragraph about the firm (copy). */
  dossier?: string;
  /** Biome ids for days 1–15 and 16–30 (Overtime stays in the second). The screen falls back while a biome has no art. */
  premises: readonly [string, string]; signs: readonly string[]; tune: RivalTune;
  ceo: CeoSpec; elites: readonly [EliteSpec, EliteSpec]; events: readonly string[];
  story: { briefing: string; memo: string; finding: string }; gossip: readonly string[];
  star: { id: StarRule; text: string }; pin: { x: number; y: number; w?: number };
}

const isMonster = (id: unknown): id is MonsterId => typeof id === 'string' && id in MONSTERS;
function check<T>(ok: boolean, what: string, v: T): T { if (!ok) throw new Error(`siteVisitRivals.json: ${what}`); return v; }
/** The eight rivals, in campaign order (checked once on load: a typo in the content fails loudly, in tests and in the build). */
export const RIVALS: readonly Rival[] = (data.rivals as unknown as Rival[]).map((r, i) => {
  check(r.chapter === i + 1, `${r.id} is chapter ${r.chapter}, expected ${i + 1}`, r);
  check(isMonster(r.ceo.art) && isMonster(r.ceo.stats) && isMonster(r.ceo.aide) && (r.ceo.aides ?? []).every(isMonster), `${r.id}: CEO art or aide is not a monster`, r);
  check(r.elites.length === 2 && r.elites.every(e => isMonster(e.type)), `${r.id}: two elites of roster monsters`, r);
  check(RULE_IDS.includes(r.ceo.rule.id) && r.ceo.phases.length === 2, `${r.id}: a known rule and two phases`, r);
  check(r.events.length === 5 && r.premises.length === 2, `${r.id}: five events and two premises`, r);
  return r;
});
export const AMBUSH_ELITES: readonly EliteSpec[] = (data.ambush as unknown as EliteSpec[]).map(e => check(isMonster(e.type), `ambush ${e.name}`, e));
export const NEMESIS_TEXT = data.nemesis as { kicker: string; quote: string; traitText: string };
export const ACTING = data.acting as { title: string; quote: string; statPct: number };
export const BIOME_NAME = data.biomes as Record<string, string>;
/** The Field Report's rotating copy: a headline under the fixed title, a line under the fixed stop cue. */
export const REPORT_COPY = ((data as { report?: { headlines?: string[]; stopLines?: string[] } }).report ?? {}) as { headlines?: readonly string[]; stopLines?: readonly string[] };
export const CHAPTERS = RIVALS.length;

/** The rival of a chapter (chapters past the campaign read as the last). */
export const rivalOf = (chapter: number): Rival => RIVALS[Math.max(1, Math.min(CHAPTERS, Math.floor(chapter) || 1)) - 1]!;
/** Which half of the visit `day` is in: days 1–15 are the first premises, the rest (Overtime too) the second. */
export const premisesHalf = (day: number): 0 | 1 => (day <= 15 ? 0 : 1);
export const premisesOf = (chapter: number, day: number): string => rivalOf(chapter).premises[premisesHalf(day)];

// ---------------------------------------------------------------- fixed staff: their stat budget
/**
 * An elite or CEO is a named roster monster (docs/58 §8). Its HP and hit are scaled to the stat budget of the v1 pick it
 * replaces (the mean of the tier's pool for an elite, the v1 Lord's block for a CEO), so the campaign keeps doc 54's
 * wall while each rival's staff keeps its own shape (a tank's defence, a caster's speed, its special).
 */
export function budget(type: MonsterId, ref: readonly MonsterId[]): { hp: number; hit: number } {
  const hit = (id: MonsterId) => Math.max(MONSTERS[id].base.atk, MONSTERS[id].base.mag);
  const mean = (f: (id: MonsterId) => number) => ref.reduce((t, id) => t + f(id), 0) / Math.max(1, ref.length);
  return { hp: mean(id => MONSTERS[id].base.hp) / MONSTERS[type].base.hp, hit: mean(hit) / hit(type) };
}

// ---------------------------------------------------------------- the Nemesis on day 20 (C5)
/**
 * docs/58 §8.4 [C5]: the rival's day-20 elite is the default; the Nemesis takes day 20 once a chapter, on the first visit
 * after it has visited you in the main game. `seen` is the department's record of the Nemesis visit (`nemesis.met`) it
 * last took day 20 at, per chapter.
 */
export function nemesisDue(met: number | undefined, seen: Record<string, number> | undefined, chapter: number): boolean {
  return (met ?? 0) >= 1 && (met ?? 0) > (seen?.[String(chapter)] ?? 0);
}

// ---------------------------------------------------------------- dossier stars
export const STAR_INTEL = 20;
/** What the stars read from a filed visit. */
export interface StarFacts { bossBeaten: boolean; day: number; redTapeSpent: number; owned: Record<string, number>; actives: string[]; depts: Record<string, number>; cash: number; cls: ClassId; hpPct: number }
/** The three stars of a rival this visit earned: [beat the CEO, reach day 45, the rival's own brief]. */
export function starsEarned(chapter: number, f: StarFacts): [boolean, boolean, boolean] {
  const beat = f.bossBeaten;
  const own = (() => {
    if (!beat) return false;
    switch (rivalOf(chapter).star.id) {
      case 'no_red_tape': return f.redTapeSpent === 0;
      case 'evolved': return f.actives.some(id => (f.owned[id] ?? 0) >= 5);
      case 'paperwork_pair': return (f.depts.paperwork ?? 0) >= 2;
      case 'rich': return f.cash >= 100;
      case 'four_actives': return f.actives.length >= 4;
      case 'bard': return f.cls === 'bard';
      case 'healthy': return f.hpPct > 50;
      case 'lean': return f.actives.length <= 2;
    }
  })();
  return [beat, f.day >= 45, own];
}
/** Stars as a 3-bit mask (bit 0 the CEO, bit 1 day 45, bit 2 the brief). */
export const starMask = (s: readonly boolean[]) => s.reduce((m, on, i) => m | (on ? 1 << i : 0), 0);
export const starCount = (mask: number) => (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1);

// ---------------------------------------------------------------- copy picks (never the game's rng)
/**
 * A copy line picked by a hash of `key` (32-bit FNV-1a), so the same visit always shows the same line and no rng
 * stream is drawn: replays and saves are unchanged. Undefined for an empty list.
 */
export function copyHash(key: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
export const copyPick = <T>(list: readonly T[] | undefined, key: string): T | undefined => (list?.length ? list[copyHash(key) % list.length] : undefined);
/** The Field Report's headline and stop line for a visit (by its seed). */
export const reportHeadline = (seed: string) => copyPick(REPORT_COPY.headlines, `${seed}:report-headline`);
export const reportStopLine = (seed: string) => copyPick(REPORT_COPY.stopLines, `${seed}:report-stop`);

/**
 * The spec behind a named elite foe: by its trait, then its name (either compared without case, so a save from before
 * the copy pass, "Double delivery", still finds "Double Delivery"), then by its monster and special. The rival's own
 * elites first, then the roaming ambushes. Undefined for a foe no spec matches (the screen falls back to shared lines).
 */
export function eliteSpecOf(chapter: number, foe: { name?: string; trait?: string; type?: string; special?: string }): EliteSpec | undefined {
  const all = [...rivalOf(chapter).elites, ...AMBUSH_ELITES];
  const lc = (s?: string) => s?.trim().toLowerCase();
  return (foe.trait ? all.find(e => lc(e.trait) === lc(foe.trait)) : undefined)
    ?? (foe.name ? all.find(e => lc(e.name) === lc(foe.name)) : undefined)
    ?? all.find(e => e.type === foe.type && e.special === foe.special);
}
