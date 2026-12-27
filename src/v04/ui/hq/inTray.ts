// The calm HQ desk's in-tray (Package C §6, prototype 04, on Package D's 08 grid): every free thing waiting for the
// player, one row each, with its own claim. Claim all runs every direct claim in order (a sealed envelope asks for a
// choice and a free hire or training level is a place to go, so those stay one tap each). A pure selector over the
// company: nothing here changes rules or prices; each claim is the engine's own action.
import type { CompanyState } from '../../engine/company';
import { claimablePages, claimPageReward, PAGE_REWARD, SPECIAL_PAGE, SPECIAL_REWARD } from '../../engine/album';
import { awaySummary, collectAll } from '../../engine/away';
import { envelopesHeld, letterAwaiting } from '../../engine/boardMeeting';
import { claimObjective, DAILY_REWARD, ensureDaily, objectiveDone } from '../../engine/daily';
import { hirePrice } from '../../engine/actions';
import { attributeCost, canPromote, rankCap } from '../../engine/economy';
import { MAX_RANK } from '../../engine/data';
import { reviewRaids } from '../../engine/data05';
import { abbreviate } from '../../engine/format';
import { albumPageTitle } from '../../engine/text07';
import { CORES } from '../../engine/types';
import { isUnlocked, previewOnly } from '../../engine/unlocks';
import { objectiveText } from '../DailyBriefing';
import type { NavTarget } from '../rooms';
import { frontierOf } from '../defend';
import { autoStaff, breakRoom } from '../../engine/staffing';
import { dungeonOf, emptyDesks } from '../../engine/dungeon';

export type TrayKind = 'collect' | 'staff' | 'case_file' | 'briefing' | 'envelope' | 'free_hire' | 'free_training' | 'promotion';
export interface TrayItem {
  id: string;
  kind: TrayKind;
  /** one line: what it is */
  label: string;
  /** one line: what it pays, or where it leads */
  detail: string;
  /** the row's button */
  verb: 'Collect' | 'Claim' | 'Post' | 'Open' | 'Go';
  /** a direct claim (the engine's own action); absent for rows that lead somewhere */
  claim?: (c: CompanyState, now: number) => CompanyState;
  go?: NavTarget;
  /** a free job done in place (posting idle staff): its own button only, never part of Claim all */
  run?: (c: CompanyState, now: number) => CompanyState;
  /** gold and souls the claim pays, for the collect choreography */
  gold?: number; souls?: number;
}

/** Everything free on the desk right now, most valuable first. */
export function inTray(c: CompanyState, now: number, today: string): TrayItem[] {
  const out: TrayItem[] = [];
  const away = awaySummary(c, now);
  if (away.meaningful) out.push({ id: 'collect', kind: 'collect', verb: 'Collect', label: 'Supervisor takings', gold: away.gold, souls: away.souls,
    detail: [`+${abbreviate(away.gold)} gold`, away.souls ? `+${abbreviate(away.souls)} souls` : '', away.items ? `+${away.items} gear` : ''].filter(Boolean).join(' · '),
    claim: (x, t) => collectAll(x, t) });
  const front = frontierOf(c), idle = breakRoom(c).length;
  if (idle > 0 && c.raid?.dungeon !== front.n && emptyDesks(dungeonOf(c, front.n), c) > 0) out.push({ id: 'staff', kind: 'staff', verb: 'Post', label: `${idle} idle monster${idle === 1 ? '' : 's'} in the break room`, detail: 'Post them at the frontier, strongest first', run: x => autoStaff(x, frontierOf(x).n) });
  if (isUnlocked(c, 'board_meetings') && !previewOnly(c, 'board_meetings')) {
    if (letterAwaiting(c, now)) out.push({ id: 'letter', kind: 'envelope', verb: 'Open', label: 'Board Meeting: a letter awaiting your answer', detail: 'Choose a directive for your next 3 raids, or decline them all.', go: { room: 'notices' } });
    const n = envelopesHeld(c, now);
    if (n > 0) out.push({ id: 'envelope', kind: 'envelope', verb: 'Open', label: `Board Meeting: ${n} sealed envelope${n === 1 ? '' : 's'}`, detail: 'A directive for your next 3 raids. It never expires.', go: { room: 'notices' } });
  }
  if (isUnlocked(c, 'case_files')) for (const id of claimablePages(c)) {
    const r = id === SPECIAL_PAGE ? SPECIAL_REWARD : PAGE_REWARD;
    out.push({ id: `page:${id}`, kind: 'case_file', verb: 'Claim', label: `Case Files: ${albumPageTitle(id)} page`, detail: [r.gems ? `+${r.gems} gems` : '', `a free ${r.chest} chest`].filter(Boolean).join(' · '), claim: x => claimPageReward(x, id) });
  }
  if (isUnlocked(c, 'daily_briefing') && c.daily?.date === today) c.daily.objectives.forEach((o, i) => {
    if (c.daily!.claimed[i] || !objectiveDone(c, o)) return;
    out.push({ id: `briefing:${i}`, kind: 'briefing', verb: 'Claim', label: `Briefing: ${objectiveText(o)}`, detail: `+${DAILY_REWARD.perObjective} gems`, claim: x => claimObjective(ensureDaily(x, today), i) });
  });
  if (c.tavern.candidates.length > 0 && hirePrice(c) === 0) out.push({ id: 'free_hire', kind: 'free_hire', verb: 'Go', label: 'A free hire at the Monster Mixer', detail: 'Pick one of today’s candidates', go: { room: 'crew' } }); // the six buildings: hiring is the Mixer's Recruit section
  const cap = rankCap(c.rank);
  const free = CORES.filter(core => c.attributes[core] + 1 <= cap && attributeCost(c.attributes[core] + 1, c.rank) === 0).length;
  if (free > 0) out.push({ id: 'free_training', kind: 'free_training', verb: 'Go', label: `${free} free training level${free === 1 ? '' : 's'}`, detail: 'Company training: the first level of each attribute is on the house', go: { room: 'company' } });
  if (c.rank < MAX_RANK && canPromote(c.attributes, c.rank) && c.counters.raidsWon >= reviewRaids(c.rank)) out.push({ id: 'promotion', kind: 'promotion', verb: 'Go', label: 'Your performance review is ready', detail: 'Promotion waits in Company', go: { room: 'company' } });
  return out;
}

/** Claim all: every direct claim in the tray, in order. A claim that is no longer valid is skipped, never thrown. */
export function claimAll(c: CompanyState, items: readonly TrayItem[], now: number): CompanyState {
  let next = c;
  for (const it of items) {
    if (!it.claim) continue;
    try { next = it.claim(next, now); } catch { /* claimed meanwhile: skip */ }
  }
  return next;
}
/** How many rows Claim all would claim. */
export const claimable = (items: readonly TrayItem[]) => items.filter(i => i.claim).length;
