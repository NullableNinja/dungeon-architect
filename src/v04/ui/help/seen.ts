import type { CompanyState } from '../../engine/company';
import { UNLOCKS } from '../../engine/data';
import type { CoachId, ExplainerId } from './handbook';

/**
 * Seen flags for the onboarding layer (design §6.4, §11.4). They live in the save as `CompanyState.seen`; a missing
 * list (older saves) means nothing has been seen. Ids in use:
 * - `orientation` — the guided first raid is finished or skipped;
 * - `orientation-offer` — the "Orientation available" card for existing saves was answered;
 * - `orientation-requested` — the player asked to (re)take the orientation, so the coach runs on the next raid;
 * - `coach:<step>` — one coach mark was dismissed;
 * - an explainer id (`forks`, `cards`, `blacksmith`, `managers`, `soul_tuning`, `treasury`) — its card was read.
 */
type WithSeen = CompanyState & { seen?: string[] };
const list = (c: CompanyState): string[] => (c as WithSeen).seen ?? [];

export function hasSeen(c: CompanyState, id: string): boolean {
  return list(c).includes(id);
}
/** Mark `id` seen. Idempotent: returns the same object when it is already marked. */
export function markSeen(c: CompanyState, id: string): CompanyState {
  if (hasSeen(c, id)) return c;
  return { ...c, seen: [...list(c), id] } as CompanyState;
}
/** Mark several ids at once (idempotent). */
export function markAllSeen(c: CompanyState, ids: readonly string[]): CompanyState {
  return ids.reduce(markSeen, c);
}
/** "Replay orientation": forget the coach's progress and ask for the guided tour on the next (or current) raid. */
export function requestOrientation(c: CompanyState): CompanyState {
  const kept = list(c).filter(id => id !== 'orientation' && !id.startsWith('coach:'));
  return { ...c, seen: kept.includes('orientation-requested') ? kept : [...kept, 'orientation-requested'] } as CompanyState;
}

// ---------- when things show (pure, so the tests and the integrator can ask) ----------

/** The guided first raid runs until finished or skipped, on a new company (first raid) or when asked for. */
export function coachActive(c: CompanyState, forced = false): boolean {
  if (hasSeen(c, 'orientation')) return false;
  return c.counters.raids <= 1 || forced || hasSeen(c, 'orientation-requested');
}
const coachTouched = (c: CompanyState) => ((c as WithSeen).seen ?? []).some(id => id.startsWith('coach:'));

/**
 * The coach mark to show now, from the raid state, or null. Marks only appear while the board is waiting for the
 * player (stage roll or fork), never over a battle or a pick, and each one shows until it is dismissed or its moment
 * passes. Order: intro → stations → roll → tiles → alarm, with fork whenever the party stops at one.
 */
export function coachStep(c: CompanyState, forced = false): CoachId | null {
  if (!coachActive(c, forced)) return null;
  const open = (id: CoachId) => !hasSeen(c, `coach:${id}`);
  const r = c.raid;
  if (!r) {
    // The outcome mark closes a tour that actually ran: a brand-new company's first raid, or a requested replay
    // that got at least one mark in (requestOrientation clears older marks).
    const ran = c.counters.raids <= 1 ? c.counters.raids === 1 : coachTouched(c);
    return c.lastOutcome && ran && open('outcome') ? 'outcome' : null;
  }
  if (r.stage === 'fork') return open('fork') ? 'fork' : null;
  if (r.stage !== 'roll') return null;
  if (r.turn === 0 && open('intro')) return 'intro';
  if (r.turn === 0 && open('stations')) return 'stations';
  if (r.turn <= 1 && open('roll')) return 'roll';
  if (r.log.some(l => l.roll !== null) && open('tiles')) return 'tiles';
  if (r.turn >= 2 && open('alarm')) return 'alarm';
  return null;
}

/**
 * The one-time "Orientation available" card for saves that started before the guided raid existed (§11.4). Players
 * who already met the coach (finished, skipped, or dismissed any mark) are not offered it again.
 */
export function orientationOfferDue(c: CompanyState): boolean {
  return c.counters.raids > 1 && !hasSeen(c, 'orientation-offer') && !hasSeen(c, 'orientation') && !coachTouched(c);
}

/**
 * Whether a first-time explainer should show now. Nothing shows while the guided raid is running (the coach covers
 * it), and each shows once. `chestAffordable` comes from the Treasury engine (`chestPrice`), which the caller owns.
 */
export function explainerDue(c: CompanyState, id: ExplainerId, ctx: { chestAffordable?: boolean } = {}): boolean {
  if (hasSeen(c, id) || coachActive(c)) return false;
  switch (id) {
    case 'forks': return c.raid?.stage === 'fork';
    case 'cards': return c.raid?.stage === 'pick';
    case 'blacksmith': return c.rank >= UNLOCKS.blacksmith;
    case 'soul_tuning': return c.rank >= UNLOCKS.soulTuning;
    case 'managers': return c.dungeons.some(d => d.cleared);
    case 'treasury': return !!ctx.chestAffordable;
    default: return false;
  }
}
/** The first due explainer among `ids` (one at a time per screen, §11.4), or null. */
export function nextExplainer(c: CompanyState, ids: readonly ExplainerId[], ctx: { chestAffordable?: boolean } = {}): ExplainerId | null {
  return ids.find(id => explainerDue(c, id, ctx)) ?? null;
}
