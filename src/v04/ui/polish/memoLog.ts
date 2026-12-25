// v1.0 polish (R-057, JUN-15; R-050's "New departments" tray): what the player has already been told, so it can be found
// again. Read from the company's existing `seen` list (the rollout's `unlock:<id>` memo marks, explainer ids, the first
// Home tour and the orientation), in the order they were shown. The only new data is an optional `visit:<id>` mark in
// that same list, written when the player has been to a newly opened department. Presentation only.
import type { CompanyState } from '../../engine/company';
import { BASELINE_MARK, EXPLAIN_MARK, FEATURE_UNLOCKS, announceMark, featureUnlock, isUnlocked, previewOnly, type FeatureId } from '../../engine/unlocks';
import { EXPLAINER_IDS, EXPLAINERS, type ExplainerId } from '../help/handbookCore';
import { FIRST_HOME_MARK } from '../guide/Cues';
import { departmentTour } from '../guide/tours';

/** Written to `seen` when the player has been to a department that opened (its tray row goes away). */
export const visitMark = (id: FeatureId) => `visit:${id}`;
export const ORIENTATION_MARK = 'orientation';

export type ArchiveEntry =
  | { kind: 'memo'; key: string; id: FeatureId; title: string; line: string; /** it has a Spotlight tour to replay */ tour: boolean }
  | { kind: 'explainer'; key: string; id: ExplainerId; title: string; line: string }
  | { kind: 'tour'; key: string; id: 'first-home' | 'orientation'; title: string; line: string };

const seenOf = (c: CompanyState): readonly string[] => (Array.isArray(c.seen) ? c.seen : []);
/** Marks written before the rollout first looked at this save were filed silently (never shown), so they are not "seen". */
const shownFrom = (seen: readonly string[]) => seen.indexOf(BASELINE_MARK) + 1;
const MEMO_IDS = new Map(FEATURE_UNLOCKS.filter(f => f.rule.kind !== 'always').map(f => [announceMark(f.id), f.id] as const));
/** v1.0 B7: an explain-only memo filed before `EXPLAIN_MARK` (an older save's silent baseline) was never shown either. */
const EXPLAIN_ONLY = new Set<string>(FEATURE_UNLOCKS.filter(f => f.explainOnly).map(f => f.id));
const shownMemo = (seen: readonly string[], id: FeatureId, i: number) => i >= shownFrom(seen) && (!EXPLAIN_ONLY.has(id) || i > seen.indexOf(EXPLAIN_MARK));
const EXPLAINER_SET = new Set<string>(EXPLAINER_IDS);

/** Every memo, explainer and tour already shown, in the order shown (oldest first). */
export function archiveOf(c: CompanyState): ArchiveEntry[] {
  const seen = seenOf(c), from = shownFrom(seen);
  const out: ArchiveEntry[] = [];
  const have = new Set<string>();
  seen.forEach((mark, i) => {
    if (have.has(mark)) return;
    const memo = MEMO_IDS.get(mark);
    if (memo && i >= from && shownMemo(seen, memo, i)) {
      const f = featureUnlock(memo);
      out.push({ kind: 'memo', key: mark, id: memo, title: f.name, line: f.line, tour: departmentTour(memo).length > 0 });
    } else if (EXPLAINER_SET.has(mark)) {
      const e = EXPLAINERS[mark as ExplainerId];
      out.push({ kind: 'explainer', key: mark, id: mark as ExplainerId, title: e.title, line: e.body });
    } else if (mark === FIRST_HOME_MARK) {
      out.push({ kind: 'tour', key: mark, id: 'first-home', title: 'Your first floor plan', line: 'Boss rooms need staff, or parties walk straight past them.' });
    } else if (mark === ORIENTATION_MARK) {
      out.push({ kind: 'tour', key: mark, id: 'orientation', title: 'Orientation', line: 'The guided first raid: roll, herd at a fork, the boss fight and the statement.' });
    } else return;
    have.add(mark);
  });
  return out;
}

/** Departments whose memo was shown (or filed) but that the player has not visited yet, newest first. */
export function newDepartments(c: CompanyState, max = 3): FeatureId[] {
  const seen = seenOf(c), from = shownFrom(seen);
  if (from === 0) return [];
  const visited = new Set(seen.filter(m => m.startsWith('visit:')));
  const out: FeatureId[] = [];
  for (let i = seen.length - 1; i >= from && out.length < max; i--) {
    const id = MEMO_IDS.get(seen[i]!);
    if (id && shownMemo(seen, id, i) && !visited.has(visitMark(id)) && isUnlocked(c, id) && !previewOnly(c, id) && !out.includes(id)) out.push(id);
  }
  return out;
}
/** Mark departments visited (idempotent; returns `c` itself when nothing changes). */
export function markVisited(c: CompanyState, ids: readonly FeatureId[]): CompanyState {
  const seen = seenOf(c);
  const add = ids.map(visitMark).filter(m => !seen.includes(m));
  return add.length ? { ...c, seen: [...seen, ...add] } : c;
}

/** A request from the Handbook's Tips & memos to replay something (the app shell does it: navigate, then tour). */
export type ReplayRequest = { kind: 'memo'; id: FeatureId } | { kind: 'first-home' } | { kind: 'orientation' };
const REPLAY_EVENT = 'da:v1-replay';
export function requestReplay(r: ReplayRequest): void { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(REPLAY_EVENT, { detail: r })); }
export function onReplay(handler: (r: ReplayRequest) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const on = (e: Event) => handler((e as CustomEvent<ReplayRequest>).detail);
  window.addEventListener(REPLAY_EVENT, on);
  return () => window.removeEventListener(REPLAY_EVENT, on);
}
