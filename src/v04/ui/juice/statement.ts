/**
 * v1 juice: the Quarterly Statement's new lines, as pure text builders over the raid journal and the company.
 * R-015 (PRIYA-19, DANA-13): "So close" when the heroes limped out, plus a one-line reason for a loss. R-041 (DANA-03):
 * "Your calls", crediting what the player chose by hand. R-035: the best trap combo. Never an offer, never a sale.
 */
import type { CompanyState } from '../../engine/company';
import { gapWords, getStronger, strengthGap } from '../../engine/advice';
import { dungeonOf } from '../../engine/dungeon';
import type { RaidOutcome } from '../../engine/raid';
import type { BossGate } from '../../engine/types';
import type { RaidJournal } from './journal';
import { countedList, theName } from '../ux2/copy';

/** The heroes still standing at the end and their share of max HP left, or null without a snapshot. */
export function escapees(j: RaidJournal | null): { names: string[]; pct: number } | null {
  const r = j?.last;
  if (!r) return null;
  const hp = (id: string, now: number) => (r.battle ? r.battle.finalHp[id] ?? now : now);
  const up = r.heroes.map(h => ({ h, hp: hp(h.id, h.hp) })).filter(x => x.hp > 0);
  if (!up.length) return null;
  const left = up.reduce((t, x) => t + x.hp, 0), max = up.reduce((t, x) => t + Math.max(1, x.h.maxHp), 0);
  return { names: up.map(x => x.h.name), pct: Math.max(1, Math.round((left / max) * 100)) };
}
/** The near-miss line under WRITTEN OFF: shown when the heroes who got out had 25% of their HP or less. */
export const SO_CLOSE_PCT = 25;
export function soCloseLine(o: Pick<RaidOutcome, 'won' | 'abandoned'>, j: RaidJournal | null): string | null {
  if (o.won || o.abandoned) return null;
  const e = escapees(j);
  if (!e || e.pct > SO_CLOSE_PCT) return null;
  return e.names.length === 1 ? `So close: ${e.names[0]} escaped with ${e.pct}% HP.` : `So close: ${e.names.length} heroes escaped with ${e.pct}% HP between them.`;
}

const GATE_ROOM: Record<BossGate, string> = { mini: 'Mini-boss room', mid: 'Mid-boss room', final: 'Dungeon Heart' };
/** One line on why a raid was lost, from what already exists: unstaffed gates, campfire heals, shrine blessings, advice. */
export function lossReason(c: CompanyState, o: Pick<RaidOutcome, 'won' | 'abandoned' | 'dungeon'>, j: RaidJournal | null): string | null {
  if (o.won || o.abandoned) return null;
  const d = c.dungeons.some(x => x.n === o.dungeon) ? dungeonOf(c, o.dungeon) : null;
  const gates = [...(j?.unstaffed ?? [])];
  if (d) for (const g of ['mini', 'mid', 'final'] as const) if (!d.bosses[g].length && !gates.includes(g)) gates.push(g);
  if (gates.includes('final')) return 'Why: the Dungeon Heart had nobody on duty, so they walked right in. Staff the Heart.';
  if (gates.length) return `Why: the ${GATE_ROOM[gates[0]!]} was unstaffed, so they strolled past it.`;
  // H1 (20261226-claude-h1-010, the lead's ruling): when the odds are Long, name the strength gap and the fix, not a
  // flavour reason (a campfire, a shrine) that no herding would have overcome.
  let gap: ReturnType<typeof strengthGap> = null;
  try { gap = strengthGap(c, o.dungeon); } catch { gap = null; }
  if (gap !== null) {
    let top: string | undefined;
    try { top = getStronger(c, o.dungeon, 1).find(a => a.kind !== 'replay')?.title; } catch { top = undefined; }
    // H1 (h1-017, Q1-032): a band from the scratch raids ("well above", "about 2×", "just above"), never a raw ratio.
    return `Why: they're ${gapWords(gap)}. ${top ? `The biggest fix right now: ${top}.` : 'Raid an easier dungeon to train up.'}`;
  }
  if (j && j.campfires > 0 && j.campfirePct >= 10) return `Why: they healed at ${j.campfires === 1 ? 'a campfire' : `${j.campfires} campfires`} (+${Math.round(j.campfirePct)}% HP). Herd them away from the fires.`;
  if (j && j.shrines >= 2) return `Why: ${j.shrines} shrine blessings made them stronger. Herd them away from shrines.`;
  let fix: string | undefined;
  try { fix = getStronger(c, o.dungeon, 1)[0]?.title; } catch { fix = undefined; }
  return fix ? `Why: the Heart crew was outmatched. The biggest fix right now: ${fix}.` : 'Why: the Heart crew was outmatched this time.';
}

const times = (n: number) => (n === 1 ? 'once' : `${n}×`);
/** "Your calls": what the player chose by hand this raid, most telling first (at most four lines; none = autopilot). */
export function yourCalls(j: RaidJournal | null): string[] {
  if (!j) return [];
  const c = j.calls, lines: string[] = [];
  const herded = Object.entries(c.herded).sort((a, b) => b[1].times - a[1].times || b[1].pct - a[1].pct);
  // v1.0 UX pass 2 (#13): "into the Copy Room", never "into the The Copy Room"; repeated cards counted, not listed twice
  for (const [name, h] of herded.slice(0, 2)) lines.push(`You herded them into ${theName(name)} ${times(h.times)}${h.pct >= 1 ? ` (−${Math.round(h.pct)}% HP)` : ''}.`);
  const avoided = Object.entries(c.avoided).sort((a, b) => b[1] - a[1]);
  if (avoided[0]) lines.push(`You steered them clear of ${theName(avoided[0][0])} ${times(avoided[0][1])}.`);
  if (c.bent) lines.push(`You bent ${c.bent === 1 ? 'a roll' : `${c.bent} rolls`} with Red Tape.`);
  if (c.cards.length) lines.push(`You picked ${countedList(c.cards)}.`);
  if (c.memos.length) lines.push(c.memos.length === 1 ? `You signed off “${c.memos[0]}”.` : `You signed off ${c.memos.length} memos.`);
  if (c.builds) lines.push(`You signed off ${c.builds === 1 ? 'a build job' : `${c.builds} build jobs`}.`);
  return lines.slice(0, 4);
}
/** The statement's combo line (display only: a combo pays nothing). */
export const comboLine = (j: RaidJournal | null): string | null => (j && j.bestCombo >= 2 ? `Best trap combo: ×${j.bestCombo}` : null);
