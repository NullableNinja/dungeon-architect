/**
 * The Notice Board page's reads: the summary (./summary, a leaf the Town card shares) and today's tip (Handbook
 * questions, so it stays out of the entry bundle).
 */
import type { CompanyState } from '../../engine/company';
import { CHAPTERS, type Question } from '../help/questions';
import { pageHidden, pageLock } from '../help/seen';

export { claimBriefing, comingUp, noticesSummary, type NoticesSummary } from './summary';

/** Today's tip: one question from the Handbook that is open to this company, the same all day (keyed on the date). */
export function tipOfTheDay(c: CompanyState, date: string): Question | null {
  const rows = CHAPTERS.flatMap(ch => ch.rows).filter(q => !pageHidden(c, q.page) && !pageLock(c, q.page));
  if (!rows.length) return null;
  let h = 0;
  for (const ch of date) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return rows[h % rows.length]!;
}
