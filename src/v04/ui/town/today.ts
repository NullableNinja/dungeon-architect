// S7 · docs/98 (redesign C, `redesignC`): the Town's three-line Today list. GO's own task is the one row with the GO mark
// (rule 2: one lit thing); the next two are GO's next steps, each a tap away from its place. H1 builds the feed
// (`todayList()`); until it lands this adapter reads the same engine GO reads (`uxNextTask`), so the swap is one import.
import type { CompanyState } from '../../engine/company';
import type { NavTarget } from '../rooms';
import type { GoTask } from '../shell/GoBar';
import { uxNextTask } from '../ux2/nowSteps';
import { stepTarget } from '../help/runStep';

export interface TodayItem { id: string; text: string; sub: string; go: boolean; target?: NavTarget }
export interface Today { items: TodayItem[]; more: number }

/**
 * Up to `max` rows: GO's task first (marked), then GO's next steps that are not it. GO's task may be one the step list
 * does not carry (Defend, Resume): it still leads, in GO's own words. `more` counts the steps left over.
 */
export function todayFeed(c: CompanyState, now: number, today: string, go: GoTask | null, max = 3): Today {
  let tasks: ReturnType<typeof uxNextTask> = [];
  try { tasks = uxNextTask(c, now, today, max + 3); } catch { tasks = []; }
  const items: TodayItem[] = [];
  const first = go && !go.disabled ? tasks.find(t => t.id === go.id) : undefined;
  if (go && !go.disabled) items.push(first ? { id: first.id, text: first.title || first.text, sub: first.sub || first.why, go: true } : { id: go.id, text: go.text, sub: '', go: true });
  for (const t of tasks) {
    if (items.length >= max) break;
    if (items.some(x => x.id === t.id)) continue;
    items.push({ id: t.id, text: t.title || t.text, sub: t.sub || t.why, go: false, target: stepTarget(t) ?? undefined });
  }
  const left = tasks.filter(t => !items.some(x => x.id === t.id)).length;
  return { items, more: left };
}
