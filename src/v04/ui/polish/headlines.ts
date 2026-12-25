// v1.0 polish (R-047, PRIYA-22): "Since you left". Up to three headline lines on the "While you were away" sheet, in the
// company voice, about what happened while the player was gone: what the supervisors did, the best haul, and one thing
// ready to pick up. Pure and read-only over the company and the away summary; nothing is saved or changed.
//
// Priya's ethics rules (docs/audits/2026-12-24-priya-retention.md §6) hold for every line: news, never a sale, and never
// guilt ("you missed", "hurry", "before it's gone", "don't lose"). The cap line states a fact.
import type { CompanyState } from '../../engine/company';
import type { AwaySummary } from '../../engine/away';
import { hirePrice } from '../../engine/actions';
import { themeText } from '../../engine/content05';
import { claimableCount } from '../../engine/daily';
import { OFFLINE, dungeonName } from '../../engine/data05';
import { EMPIRE_RULES } from '../../engine/branchRules';
import { directorsOf, seatOf } from '../../engine/directors';
import { isInterim } from '../../engine/firstSession';
import { abbreviate } from '../../engine/format';
import { isUnlocked } from '../../engine/unlocks';

export interface Headline { id: 'supervisors' | 'haul' | 'gear' | 'hire' | 'briefing' | 'chair'; text: string }
export const HEADLINES_MAX = 3;

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
/** "45 min", "6 h", "6 h 30 min". */
export function shiftHours(hours: number): string {
  const min = Math.max(1, Math.round(hours * 60));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/**
 * The headlines for an away sheet showing `s`, at most HEADLINES_MAX, most newsworthy first:
 * 1. the supervisors (who kept which dungeon running, and for how long);
 * 2. the best haul (with two or more dungeons), or the gear that came in;
 * 3. one thing ready: a free hire, today's Briefing, or an empty Director's Chair.
 */
export function sinceYouLeft(c: CompanyState, s: AwaySummary, today: string): Headline[] {
  const out: Headline[] = [];
  const name = (n: number) => { const d = c.dungeons.find(x => x.n === n); return d ? dungeonName(d.n, themeText(d.theme).name) : `Dungeon ${n}`; };
  // Package C (C-12): past full pay the time away is not the time paid for (the taper), so the line names the gold banked.
  const tapered = s.hours > (EMPIRE_RULES.branches ? EMPIRE_RULES.trayHours : OFFLINE.fullHours) && s.gold > 0; // batch 1: past the in-tray
  if (s.dungeons.length === 1) {
    const d = c.dungeons.find(x => x.n === s.dungeons[0]!.n);
    const who = d && !isInterim(d) ? themeText(d.theme).managerName : 'Your Interim Supervisor';
    out.push({ id: 'supervisors', text: s.capped ? `${who} ran ${name(s.dungeons[0]!.n)} for a short shift, then took a long lunch.` : tapered ? `${who} banked ${abbreviate(s.gold)} gold at ${name(s.dungeons[0]!.n)}.` : `${who} kept ${name(s.dungeons[0]!.n)} open for ${shiftHours(s.hours)}.` });
  } else if (s.dungeons.length > 1) {
    out.push({ id: 'supervisors', text: s.capped ? `${s.dungeons.length} supervisors worked a short shift, then took a long lunch.` : tapered ? `${s.dungeons.length} supervisors banked ${abbreviate(s.gold)} gold.` : `${s.dungeons.length} supervisors kept the doors open for ${shiftHours(s.hours)}.` });
  }
  if (s.dungeons.length > 1) {
    const best = s.dungeons.reduce((a, b) => (b.gold > a.gold ? b : a));
    if (best.gold > 0) out.push({ id: 'haul', text: `Best haul: ${name(best.n)}, ${abbreviate(best.gold)} gold.` });
  } else if (s.items > 0) {
    out.push({ id: 'gear', text: `${plural(s.items, 'piece')} of gear came in with the haul.` });
  }
  const ready = readyLine(c, today);
  if (ready) out.push(ready);
  return out.slice(0, HEADLINES_MAX);
}

/** One thing waiting to be picked up, or null. */
function readyLine(c: CompanyState, today: string): Headline | null {
  if (c.tavern.candidates.length > 0 && hirePrice(c) === 0) return { id: 'hire', text: 'A free hire is waiting at the Tavern.' };
  if (isUnlocked(c, 'daily_briefing')) {
    if (c.daily?.date !== today) return { id: 'briefing', text: 'Today’s Daily Briefing is on your desk.' };
    const ready = claimableCount(c);
    if (ready > 0) return { id: 'briefing', text: `${plural(ready, 'Briefing reward')} ready to claim.` };
  }
  if (isUnlocked(c, 'directors')) {
    const free = directorsOf(c).filter(d => seatOf(c, d.id) === null);
    const chair = c.dungeons.filter(d => !d.director).at(-1);
    if (free.length && chair) return { id: 'chair', text: `A Director’s Chair is free at ${dungeonName(chair.n, themeText(chair.theme).name)}.` };
  }
  return null;
}

/** Words the headlines must never use (Priya's rules; the test checks every line against them). */
export const GUILT_WORDS = /\b(hurry|missed|miss out|lose|losing|lost|before it|expires?|only \d|last chance|don'?t forget|buy|sale|offer|deal)\b/i;
