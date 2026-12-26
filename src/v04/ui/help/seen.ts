import { PAGE_IDS as ALBUM_PAGES, claimablePages, pageProgress } from '../../engine/album';
import { PROJECTS } from '../../engine/projects'; // FQ-01
import { BUYOUT, deepestCleared } from '../../engine/buyout';
import { CAREER_UNLOCK_LEVEL } from '../../engine/careers';
import type { CompanyState } from '../../engine/company';
import { UNLOCKS } from '../../engine/data';
import { directorsOf } from '../../engine/directors';
import { monsterRarity } from '../../engine/recruit';
import { promotionTarget } from '../../engine/roster';
import type { MonsterRarity } from '../../engine/types';
import { nextTalentCost, talentsOwned } from '../../engine/talents';
import { CHESTS, chestPrice } from '../../engine/treasury';
import type { CoachId, ExplainerId, PageId } from './handbook';
import { featureOn } from '../../engine/features'; // v1.0 S6
import { FEATURE_IDS, announceMark, announcementPending, isUnlocked, opensAtLabel, type FeatureId } from '../../engine/unlocks'; // v0.8 rollout

/**
 * v0.8 rollout (docs/35_FEATURE_ROLLOUT.md): the department each explainer belongs to. An explainer waits until its
 * department opens, so nobody is told about a screen they cannot see yet; core-loop ones are always open.
 */
export const EXPLAINER_FEATURE: Record<ExplainerId, FeatureId> = {
  // v0.9.2 R-016 (JUN-03): `forge` comes with the Forge. v0.10-int: Fine-Tuning is not a rollout department; its row
  // opens at rank 2 (often before the Strategy Board's Dungeon 3 lanes), so its card follows the rank rule below.
  forks: 'raids', cards: 'raids', managers: 'supervisor', soul_tuning: 'raids', blacksmith: 'forge', treasury: 'treasury', forge: 'forge',
  strategy_board: 'strategy_board', case_files: 'case_files', daily_briefing: 'daily_briefing', directors: 'directors',
  item_audits: 'item_audits', ranked_monsters: 'merging', careers: 'careers', buyout: 'buyout',
};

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

// v0.8 WP-04: four one-line chips, each advancing on the action (designer brief WP-04).
/**
 * The coach chip due now, or null: `roll` while the board waits for a roll, `fork` at a fork, `battle` during a fight,
 * `report` on the raid's Quarterly Statement. Each shows once: the Coach marks `coach:<step>` as it appears and keeps
 * the chip up until that moment passes (see `coachMoment`), so the chip goes away when the player acts.
 */
export function coachStep(c: CompanyState, forced = false): CoachId | null {
  if (!coachActive(c, forced)) return null;
  const open = (id: CoachId) => !hasSeen(c, `coach:${id}`);
  const r = c.raid;
  if (!r) {
    // The report chip closes a tour that actually ran: a brand-new company's first raid, or a requested replay
    // that got at least one chip in (requestOrientation clears older marks).
    const ran = c.counters.raids <= 1 ? c.counters.raids === 1 : coachTouched(c);
    return c.lastOutcome && ran && open('report') ? 'report' : null;
  }
  if (r.stage === 'roll' || r.stage === 'fork' || r.stage === 'battle') { const id: CoachId = r.stage; return open(id) ? id : null; }
  return null;
}
/** The moment a chip belongs to: it stays up while this is unchanged, and goes when the player acts. */
export function coachMoment(c: CompanyState, step: CoachId): string | null {
  const r = c.raid, raids = c.counters.raids;
  if (step === 'report') return !r && c.lastOutcome ? `report:${raids}` : null;
  if (!r || r.stage !== step) return null;
  return step === 'roll' ? `roll:${raids}:${r.turn}` : step === 'fork' ? `fork:${raids}:${r.turn}:${r.moves ?? 0}` : `battle:${raids}:${r.turn}:${r.gatesDone}`;
}
/** Marks to save when `step` appears: its own, plus the end of the orientation with the last one. */
export const coachMarks = (step: CoachId): string[] => (step === 'report' ? ['coach:report', 'orientation'] : [`coach:${step}`]);
// end v0.8 WP-04

/**
 * The one-time "Orientation available" card for saves that started before the guided raid existed (§11.4). Players
 * who already met the coach (finished, skipped, or dismissed any mark) are not offered it again.
 */
export function orientationOfferDue(c: CompanyState): boolean {
  return c.counters.raids > 1 && !hasSeen(c, 'orientation-offer') && !hasSeen(c, 'orientation') && !coachTouched(c);
}

/**
 * v1.0 UX pass 2 (readiness #5): explainers a department memo already covers, word for word (the Forge memo and "The
 * Forge Is Open"; the Mergers memo and "Three of a Kind"). The memo's "Show me" tour is the first-use guidance.
 */
export const MEMO_COVERS: Partial<Record<ExplainerId, FeatureId>> = { forge: 'forge', ranked_monsters: 'merging' };
/** The first-use note inside the first card shrine (the `cards` card, said where it is used). */
export const CARDS_FIRST_USE = 'cards';

/** v0.7 explainer thresholds (Tommy's brief, 2026-12-22): Case Files after 10 distinct cards, Item Audits at item level 20. */
export const V07_EXPLAINER_THRESHOLDS = { caseFilesCards: 10, auditItemLevel: 20 } as const;

/** Distinct Case Files cards filed (the binder's own count). */
export const cardsFiled = (c: CompanyState) => ALBUM_PAGES.reduce((t, id) => t + pageProgress(c, id).owned, 0);
/**
 * E8 (via I1): `promotionTarget(rarity, company)` so capped grades don't count as mergeable once caps are on. Until E8's
 * two-argument signature reaches this branch, the company is passed through this typed view (ignored by today's
 * one-argument function). Drop the wrapper and call `promotionTarget(rarity, c)` once engine/caps.ts is merged.
 */
const promotionTargetFor = promotionTarget as (rarity: MonsterRarity, c: CompanyState) => MonsterRarity | null;
/** True when three monsters of one type and rank exist that a merge could promote (below epic). */
export function promotableTrio(c: CompanyState): boolean {
  const groups = new Map<string, number>();
  for (const m of c.monsters) {
    const rarity = monsterRarity(m);
    if (!promotionTargetFor(rarity, c)) continue; // E8: capped grades are not mergeable once caps are on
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
  if (!isUnlocked(c, EXPLAINER_FEATURE[id]) || announcementPending(c, EXPLAINER_FEATURE[id])) return false; // v0.8 rollout: memo first
  // v1.0 UX pass 2 (readiness #5): a department memo that already said the same thing counts as this card read.
  const covered = MEMO_COVERS[id];
  if (covered && hasSeen(c, announceMark(covered))) return false;
  switch (id) {
    // v0.8 WP-04: forks and cards wait for a calm moment on Home (no raid running) instead of interrupting one. Not
    // after the first raid: the coach just showed forks, and that first Home visit belongs to the Interim Supervisor.
    // v1.0 UX pass 2 (readiness #5): explained at first USE, not after. The coach's fork chip is the forks card at the
    // first fork (so it never comes back three raids later); the cards card shows inside the first card shrine itself.
    case 'forks': return !hasSeen(c, 'coach:fork') && !c.raid && !c.lastOutcome && c.counters.raids >= 2;
    case 'cards': return false;
    case 'blacksmith': return c.rank >= UNLOCKS.blacksmith;
    // v0.9.2 R-016: the Forge opens at the Dungeon 1 clear, at rank 1. A save that read the rank 3 card knows it already.
    case 'forge': return !hasSeen(c, 'blacksmith');
    case 'soul_tuning': return c.rank >= UNLOCKS.soulTuning; // the row shows from rank 2 (strategyBoardVisible)
    case 'managers': return c.dungeons.some(d => d.cleared);
    case 'treasury': return !!ctx.chestAffordable && !(c.chestsOpened > 0); // v0.8 WP-04: never right after buying one
    // v0.7
    case 'strategy_board': return talentsOwned(c) === 0 && c.souls >= nextTalentCost(c); // v0.8 WP-04: not after buying a node
    case 'case_files': return claimablePages(c).length > 0 || cardsFiled(c) >= V07_EXPLAINER_THRESHOLDS.caseFilesCards;
    case 'daily_briefing': return c.rank > 1;
    case 'directors': return directorsOf(c).length > 0;
    case 'item_audits': return c.rank >= UNLOCKS.blacksmith || c.inventory.some(i => i.level >= V07_EXPLAINER_THRESHOLDS.auditItemLevel);
    case 'ranked_monsters': return promotableTrio(c);
    // H1, Q1-015: not once a monster already follows a path (an old save that never marked the card has used careers).
    case 'careers': return c.monsters.some(m => m.level >= CAREER_UNLOCK_LEVEL) && !c.monsters.some(m => m.career);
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
 * Explainers each screen already mounts itself (v0.6): HomeScreen has `managers` (v0.8 WP-04: the raid view no longer
 * mounts `forks` and `cards`; they queue on Home), V04App has `blacksmith`/`treasury` on Gear and `soul_tuning` on Company. While one of those is
 * due, the screen's v0.7 explainer waits, so only one card is ever up.
 */
export const LEGACY_SCREEN_EXPLAINERS: Record<HelpScreen, readonly ExplainerId[]> = {
  // v0.8 WP-04: forks and cards moved to Home's calm queue (V07_SCREEN_EXPLAINERS.home).
  home: ['managers'], crew: [], gear: ['forge', 'blacksmith', 'treasury'], hire: [], company: ['soul_tuning'],
};
/** The v0.7 explainers each screen shows, in priority order. An id may sit on two screens; it still shows once. */
export const V07_SCREEN_EXPLAINERS: Record<HelpScreen, readonly ExplainerId[]> = {
  home: ['forks', 'cards', 'daily_briefing', 'directors'], // v0.8 WP-04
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

// ---------- v1.0 W4 (R-075, JUN-07): Handbook pages wait for their department ----------
/** The department each Handbook page explains; pages not listed are core and always open. */
export const PAGE_FEATURE: Partial<Record<PageId, FeatureId>> = {
  traps: 'traps', treasury: 'treasury', forge: 'forge', blacksmith: 'forge', strategy_board: 'strategy_board', case_files: 'case_files',
  daily_briefing: 'daily_briefing', directors: 'directors', item_audits: 'item_audits', ranked_monsters: 'merging', contracts: 'contracts',
  careers: 'careers', buyout: 'buyout', red_tape: 'red_tape', remodel: 'remodel', temp_agency: 'temp_agency', room_levels: 'room_levels',
  divisions: 'divisions',
  // v1.0 B7 (docs/43 C6): Silent Partners with the buyout; the Competitor Analysis meta with its department.
  silent_partners: 'buyout', intel_division: 'site_visits', market_research: 'site_visits', contract_terms: 'site_visits', hall_of_records: 'site_visits',
};
/** v1.0 S6 (Q1-012): the Handbook page that explains a department (its own id first), so a lock chip can open it. */
export function pageOfFeature(f: FeatureId): PageId | null {
  const pages = (Object.keys(PAGE_FEATURE) as PageId[]).filter(id => PAGE_FEATURE[id] === f);
  return pages.find(id => id === (f as string)) ?? pages[0] ?? null;
}
/**
 * FQ-01 (docs/audits/2026-12-26-v029-final-qa.md): Package A shipped without FeatureIds, so its split pages (stars,
 * hostile_takeover, overtime_shifts) follow its own gates: Stars count from the first raid; Special Projects open at the
 * Dungeon `PROJECTS.opensAt` clear. The engine-read duplicates written alongside them are retired from the Contents.
 */
export const RETIRED_PAGES: readonly PageId[] = ['performance_stars', 'special_projects'];
const PROJECT_PAGES: readonly PageId[] = ['hostile_takeover', 'overtime_shifts'];
/** Whether a page is left out of the Handbook (a retired duplicate, or a v1.0 feature whose switch is off). */
export function pageHidden(_c: CompanyState | undefined, id: PageId): boolean {
  if (id === 'live_events') return !featureOn('liveEvents'); // v1.0 S6: a page for a switched-off feature is absent
  return RETIRED_PAGES.includes(id);
}
/** "Opens after Dungeon 3" while a page's department is still closed (it would spoil the rollout), else null. */
export function pageLock(c: CompanyState, id: PageId): string | null {
  if (PROJECT_PAGES.includes(id)) return deepestCleared(c) >= PROJECTS.opensAt ? null : `Opens after Dungeon ${PROJECTS.opensAt}`; // FQ-01
  const f = PAGE_FEATURE[id];
  return f && !isUnlocked(c, f) ? opensAtLabel(f) : null;
}
