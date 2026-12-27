/**
 * S5 (the lead's ruling, 2026-12-27): which raid lines become the speaker pop-up. The yellow quote strip's lines that
 * have a speaker: the party's own quips (its intro at turn 0, its mid-boss line), and so the Nemesis's intro (the
 * Champion's intro already has its own ceremony card, so it is not repeated; its mid-boss line still speaks), plus boss and supervisor taunts once the engine logs them with a speaker. Once per speaker
 * per raid (onceKey = the raid's seed). Ambient and system lines have no speaker and stay in the ticker. The lines are
 * the raid log's own entries, so the raid's history already holds every line shown (no new save field).
 */
import { CONTENT } from '../../engine/content';
import type { Landing, RaidState } from '../../engine/raid';
import { CharacterSprite } from '../art05';
import type { SpeakerLine } from '../system/speakerQueue';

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
