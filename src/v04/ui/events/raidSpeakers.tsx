/**
 * S5 (the lead's rulings, 2026-12-27): which raid lines become the speaker pop-up. Tommy hates being interrupted every
 * raid, so: story parties and the Nemesis always get the card (rare and unique); the Champion's mid-boss line too (its
 * intro has its own ceremony); a pool party's leader only the first time that leader is ever seen (a small seen-set in
 * localStorage, no save change), after which their line stays in the ticker; and the walkthrough's first raid none
 * (Pip's beats own it). Lazy: RaidTicker fetches this module only for an entry that can speak (mayHaveSpeaker).
 *
 * Which raid lines can speak. The yellow quote strip's lines that
 * have a speaker: the party's own quips (its intro at turn 0, its mid-boss line), and so the Nemesis's intro (the
 * Champion's intro already has its own ceremony card, so it is not repeated; its mid-boss line still speaks), plus boss and supervisor taunts once the engine logs them with a speaker. Once per speaker
 * per raid (onceKey = the raid's seed). Ambient and system lines have no speaker and stay in the ticker. The lines are
 * the raid log's own entries, so the raid's history already holds every line shown (no new save field).
 */
import { CONTENT } from '../../engine/content';
import type { Landing, RaidState } from '../../engine/raid';
import { CharacterSprite } from '../art05';
import type { CompanyState } from '../../engine/company';
import { showSpeaker, type SpeakerLine } from '../system/speakerQueue';

/** The pop-up's line for log entry `e`, or null when the entry has no speaker. */
export function raidSpeakerLine(r: Pick<RaidState, 'info' | 'heroes' | 'nemesis'>, e: Landing): SpeakerLine | null {
  const lead = r.heroes[0];
  if (!lead) return null;
  const party = e.kind === 'start' && e.turn === 0 ? (e.text || r.info.intro) : e.kind === 'boss' && e.gate === 'mid' && e.ev?.step === 'past' ? e.text : null;
  if (!party?.trim()) return null;
  // The Champion's intro already has its own ceremony (RaidJuice's champion card quotes it): no second card for it.
  if (r.info.champion && e.kind === 'start') return null;
  const cls = CONTENT.adventurers.classes.find(c => c.id === lead.classId)?.name ?? lead.classId;
  const role = r.nemesis ? `Nemesis · ${cls}` : r.info.champion ? `Champion · ${cls}` : r.info.story ? `${r.info.name} · ${cls}` : cls;
  return { speakerId: `hero:${lead.id}`, name: lead.name, role, line: party, art: <CharacterSprite look={lead.look} classId={lead.classId} /> };
}
/** Auto-dismiss on Autopilot or at 4× (5 s); otherwise the card waits for Continue. */
export const speakerDismissMs = (autopilot: boolean, speed: number): number | null => (autopilot || speed >= 4 ? 5000 : null);

const SEEN_KEY = 'da:speakers-seen';
function seenLeaders(): Set<string> {
  try { return new Set(JSON.parse(window.localStorage.getItem(SEEN_KEY) ?? '[]') as string[]); } catch { return new Set(); }
}
/** Has this pool-party leader spoken in a card before (on this device)? Marks them as seen. */
export function firstSighting(name: string): boolean {
  const seen = seenLeaders();
  if (seen.has(name)) return false;
  seen.add(name);
  try { window.localStorage.setItem(SEEN_KEY, JSON.stringify([...seen].slice(-400))); } catch { /* private mode: every sighting counts as the first */ }
  return true;
}
/** RaidTicker's call for a new log entry: the card when the rules allow it, once per speaker per raid. */
export function speakEntry(company: CompanyState | undefined, r: RaidState, e: Landing, opts: { autopilot: boolean; speed: number }): void {
  if (company && (company.counters?.raids ?? 0) <= 1) return; // the first raid ever (startRaid counted it): the walkthrough's, Pip's
  const line = raidSpeakerLine(r, e);
  if (!line) return;
  const pool = !r.nemesis && !r.info.story && !r.info.champion;
  if (pool && !firstSighting(line.name)) return; // a pool leader seen before: the ticker has the line
  void showSpeaker(line, { onceKey: r.seed, autoDismissMs: speakerDismissMs(opts.autopilot, opts.speed) });
}
