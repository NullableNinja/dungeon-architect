/**
 * The Notice Board (navigation case study, "six buildings", approved by Tommy 2026-12-27): today's jobs and rewards in
 * one building. It absorbs the Memo, the HQ in-tray's Briefing and Board Meeting rows, and the unlock memos; in preview
 * it also holds live events and the season pass. This is the pure read the page and the Town card share (S7: the card's
 * status line and its one-tap Claim). Presentation only: every claim is the engine's own action.
 */
import type { CompanyState } from '../../engine/company';
import { activeDirective, envelopesHeld, letterAwaiting } from '../../engine/boardMeeting';
import { claimObjective, ensureDaily, objectiveDone } from '../../engine/daily';
import { featureOn } from '../../engine/features';
import { eventsSummary } from '../../engine/liveEvents/summary';
import { featureUnlock, isUnlocked, nextLocked, opensAtLabel, pendingAnnouncements, previewOnly, FEATURE_UNLOCKS, type FeatureId } from '../../engine/unlocks';
import { CHAPTERS, type Question } from '../help/questions';
import { pageHidden, pageLock } from '../help/seen';

export interface NoticesSummary {
  /** The Briefing: open (unlocked), filed and total objectives, and how many are ready to claim now. */
  briefing: { open: boolean; done: number; total: number; ready: number; opens: string | null };
  /** Board Meetings: open, sealed envelopes held, a letter awaiting an answer, the directive in force. */
  board: { open: boolean; envelopes: number; letter: boolean; directive: string | null; opens: string | null };
  /** Unlock memos still to read, in schedule order. */
  memos: FeatureId[];
  /** Live events (preview only, while the `liveEvents` switch is on): rewards waiting on the track. */
  events: { open: boolean; name: string; ready: number } | null;
  /** Everything waiting for a tap: Briefing claims + envelopes + an unanswered letter + unread memos + event claims. */
  waiting: number;
  /** The card's one line ("Briefing 2/3 · 1 envelope"). */
  line: string;
}

/** Today's Briefing as the panel shows it (DailyBriefing's briefingFor): the stored day, or the day `ensureDaily` rolls. */
const today = (c: CompanyState, date: string) => (c.daily?.date === date ? c.daily : ensureDaily(c, date).daily);

/** The Notice Board right now. `date` is the local yyyy-mm-dd key (the engine never reads the clock). */
export function noticesSummary(c: CompanyState, now: number, date: string): NoticesSummary {
  const bOpen = isUnlocked(c, 'daily_briefing');
  const daily = bOpen ? today(c, date) : null;
  const total = daily?.objectives.length ?? 3;
  const done = daily ? daily.claimed.filter(Boolean).length : 0;
  const view = daily ? { ...c, daily } : c;
  const ready = daily ? daily.objectives.filter((o, i) => !daily.claimed[i] && objectiveDone(view, o)).length : 0;
  const mOpen = isUnlocked(c, 'board_meetings') && !previewOnly(c, 'board_meetings');
  const envelopes = mOpen ? envelopesHeld(c, now) : 0, letter = mOpen && letterAwaiting(c, now);
  const active = mOpen ? activeDirective(c) : null;
  const memos = pendingAnnouncements(c);
  let events: NoticesSummary['events'] = null;
  if (featureOn('liveEvents')) { try { const s = eventsSummary(c); if (s.open) events = { open: true, name: s.name, ready: s.ready }; } catch { events = null; } }
  const waiting = ready + envelopes + (letter ? 1 : 0) + memos.length + (events?.ready ?? 0);
  const parts = [
    bOpen ? `Briefing ${done}/${total}` : '',
    envelopes ? `${envelopes} envelope${envelopes === 1 ? '' : 's'}` : letter ? 'A letter to answer' : '',
    memos.length ? `${memos.length} memo${memos.length === 1 ? '' : 's'}` : '',
    events?.ready ? `${events.name}: ${events.ready} to claim` : '',
  ].filter(Boolean);
  return {
    briefing: { open: bOpen, done, total, ready, opens: bOpen ? null : opensAtLabel('daily_briefing') },
    board: { open: mOpen, envelopes, letter, directive: active ? `${active.directive.name} · ${active.raidsLeft} raid${active.raidsLeft === 1 ? '' : 's'} left` : null,
      opens: isUnlocked(c, 'board_meetings') ? null : opensAtLabel('board_meetings') },
    memos, events, waiting, line: parts.join(' · ') || 'Nothing pinned up today',
  };
}

/** The card's one tap: claim every finished Briefing job (each is the engine's claimObjective). Unchanged when none. */
export function claimBriefing(c: CompanyState, date: string): CompanyState {
  if (!isUnlocked(c, 'daily_briefing')) return c;
  let next = ensureDaily(c, date);
  next.daily!.objectives.forEach((o, i) => { if (!next.daily!.claimed[i] && objectiveDone(next, o)) { try { next = claimObjective(next, i); } catch { /* claimed meanwhile */ } } });
  return next;
}

/** The next department still closed, for the memos section's "Coming up" line (explain-only memos never show here). */
export function comingUp(c: CompanyState): { name: string; opens: string } | null {
  const id = nextLocked(c, FEATURE_UNLOCKS.map(f => f.id));
  return id ? { name: featureUnlock(id).name, opens: opensAtLabel(id) } : null;
}

/** Today's tip: one question from the Handbook that is open to this company, the same all day (keyed on the date). */
export function tipOfTheDay(c: CompanyState, date: string): Question | null {
  const rows = CHAPTERS.flatMap(ch => ch.rows).filter(q => !pageHidden(c, q.page) && !pageLock(c, q.page));
  if (!rows.length) return null;
  let h = 0;
  for (const ch of date) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return rows[h % rows.length]!;
}
