import { PAGE_IDS as ALBUM_PAGES, claimablePages, pageProgress } from '../../engine/album';
import { BUYOUT, deepestCleared } from '../../engine/buyout';
import { CAREER_UNLOCK_LEVEL } from '../../engine/careers';
import type { CompanyState } from '../../engine/company';
import { UNLOCKS } from '../../engine/data';
import { directorsOf } from '../../engine/directors';
import { monsterRarity } from '../../engine/recruit';
import { promotionTarget } from '../../engine/roster';
import { BRANCHES, NODES_PER_BRANCH, nextTalentCost, talentsOwned } from '../../engine/talents';
import { CHESTS, chestPrice } from '../../engine/treasury';
import type { CoachId, ExplainerId } from './handbook';

/**
 * Seen flags for the onboarding layer (design §6.4, §11.4). They live in the save as `CompanyState.seen`; a missing
 * list (older saves) means nothing has been seen. Ids in use:
 * - `orientation` — the guided first raid is finished or skipped;
 * - `orientation-offer` — the "Orientation available" card for existing saves was answered;
 * - `orientation-requested` — the player asked to (re)take the orientation, so the coach runs on the next raid;
 * - `coach:<step>` — one coach mark was dismissed;
 * - an explainer id (`forks`, `cards`, `blacksmith`, `managers`, `soul_tuning`, `treasury`, and the v0.7 `strategy_board`,
 *   `case_files`, `daily_briefing`, `directors`, `item_audits`, `ranked_monsters`, `careers`, `buyout`) — its card was read.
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

/** v0.7 explainer thresholds (Tommy's brief, 2026-12-22): Case Files after 10 distinct cards, Item Audits at item level 20. */
export const V07_EXPLAINER_THRESHOLDS = { caseFilesCards: 10, auditItemLevel: 20 } as const;

/** Distinct Case Files cards filed (the binder's own count). */
export const cardsFiled = (c: CompanyState) => ALBUM_PAGES.reduce((t, id) => t + pageProgress(c, id).owned, 0);
/** True when three monsters of one type and rank exist that a merge could promote (below epic). */
export function promotableTrio(c: CompanyState): boolean {
  const groups = new Map<string, number>();
  for (const m of c.monsters) {
    const rarity = monsterRarity(m);
    if (!promotionTarget(rarity)) continue;
    const key = `${m.type}:${rarity}`;
    const n = (groups.get(key) ?? 0) + 1;
    if (n >= 3) return true;
    groups.set(key, n);
  }
  return false;
}
/** Whether any chest in the Treasury is affordable now (the `treasury` explainer's trigger). */
export const chestAffordable = (c: CompanyState) => CHESTS.some(ch => (ch.currency === 'gold' ? c.gold : c.gems) >= chestPrice(c, ch.id));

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
    // v0.7
    case 'strategy_board': return talentsOwned(c) < BRANCHES.length * NODES_PER_BRANCH && c.souls >= nextTalentCost(c);
    case 'case_files': return claimablePages(c).length > 0 || cardsFiled(c) >= V07_EXPLAINER_THRESHOLDS.caseFilesCards;
    case 'daily_briefing': return c.rank > 1;
    case 'directors': return directorsOf(c).length > 0;
    case 'item_audits': return c.rank >= UNLOCKS.blacksmith || c.inventory.some(i => i.level >= V07_EXPLAINER_THRESHOLDS.auditItemLevel);
    case 'ranked_monsters': return promotableTrio(c);
    case 'careers': return c.monsters.some(m => m.level >= CAREER_UNLOCK_LEVEL);
    case 'buyout': return deepestCleared(c) >= BUYOUT.unlockDungeon;
    default: return false;
  }
}
/** The first due explainer among `ids` (one at a time per screen, §11.4), or null. */
export function nextExplainer(c: CompanyState, ids: readonly ExplainerId[], ctx: { chestAffordable?: boolean } = {}): ExplainerId | null {
  return ids.find(id => explainerDue(c, id, ctx)) ?? null;
}

// ---------- v0.7: which explainer a screen shows ----------
export type HelpScreen = 'home' | 'crew' | 'gear' | 'hire' | 'company';
/**
 * Explainers each screen already mounts itself (v0.6): HomeScreen has `managers`, the raid view (inside Home) has
 * `forks` and `cards`, V04App has `blacksmith`/`treasury` on Gear and `soul_tuning` on Company. While one of those is
 * due, the screen's v0.7 explainer waits, so only one card is ever up.
 */
export const LEGACY_SCREEN_EXPLAINERS: Record<HelpScreen, readonly ExplainerId[]> = {
  home: ['managers', 'forks', 'cards'], crew: [], gear: ['blacksmith', 'treasury'], hire: [], company: ['soul_tuning'],
};
/** The v0.7 explainers each screen shows, in priority order. An id may sit on two screens; it still shows once. */
export const V07_SCREEN_EXPLAINERS: Record<HelpScreen, readonly ExplainerId[]> = {
  home: ['daily_briefing', 'directors'],
  crew: ['ranked_monsters', 'careers'],
  gear: ['item_audits'],
  hire: ['ranked_monsters'],
  company: ['buyout', 'strategy_board', 'case_files', 'directors'],
};
/**
 * The v0.7 explainer `screen` should show now, or null: none during the guided raid, none while that screen's v0.6
 * explainer is due, and at most one (the first due in V07_SCREEN_EXPLAINERS order). Mount with `ScreenExplainer`.
 */
export function v07ExplainerFor(c: CompanyState, screen: HelpScreen): ExplainerId | null {
  if (coachActive(c)) return null;
  const legacy = LEGACY_SCREEN_EXPLAINERS[screen];
  if (legacy.length && nextExplainer(c, legacy, { chestAffordable: legacy.includes('treasury') && chestAffordable(c) })) return null;
  return nextExplainer(c, V07_SCREEN_EXPLAINERS[screen]);
}
