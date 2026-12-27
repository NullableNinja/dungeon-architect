// The Town hub (the navigation case study, approved by Tommy 2026-12-27): six buildings, one job each, plus the Store in
// preview. The street at the top shows their facades; below it each building is a card with its status, a badge only
// when something waits, and its one-tap action with the price. The card body opens the building's page.
// Every old place folds into one building (its `members`), so its to-dos count on that card and its Directory link sits
// under it. Pure selectors over the company: every action is the engine's own call or a navigation.
import type { CompanyState } from '../../engine/company';
import { awaySummary, collectAll } from '../../engine/away';
import { abbreviate } from '../../engine/format';
import { autoEquip } from '../../engine/equip';
import { levelAll, levelAllPlan, totalTakings } from '../../engine/branches';
import { claimableCount, claimObjective, ensureDaily, objectiveDone } from '../../engine/daily';
import { buyAttribute, hirePrice } from '../../engine/actions';
import { attributeCost, canPromote, rankCap } from '../../engine/economy';
import { MAX_RANK } from '../../engine/data';
import { reviewRaids } from '../../engine/data05';
import { CORES } from '../../engine/types';
import { envelopesHeld } from '../../engine/boardMeeting';
import { autoMergeMonsters, breakRoom, autoStaff } from '../../engine/staffing';
import { dungeonOf, emptyDesks } from '../../engine/dungeon';
import { CAREER_UNLOCK_LEVEL } from '../../engine/careers';
import { isUnlocked, opensAtLabel, previewOnly, type FeatureId } from '../../engine/unlocks';
import { vouchersHeld } from '../../engine/siteVisitSave';
import { introAllows } from '../../engine/intro/progress';
import { defendState, frontierOf, runFix } from '../defend';
import type { NavTarget } from '../rooms';
import { BUILDINGS, facadeOf, todoOf, type FacadeState, type TownArtId } from './buildings';
import { TOWN_EXTRAS, type TownExtra } from './extras';
import { requestCrew, requestTempAgency } from './requests';

export type HubId = 'dungeons' | 'mixer' | 'tavern' | 'blacksmith' | 'headoffice' | 'noticeboard' | 'store';

/** A card's one-tap action: an engine call done on the card, Defend (the app's own), or a room to open. */
export type HubAction = { label: string; price?: string } & (
  | { kind: 'run'; run: (c: CompanyState, now: number) => CompanyState; sound: 'coin' | 'tap' | 'rankup' | 'level' }
  | { kind: 'defend' }
  | { kind: 'nav'; target: NavTarget; prepare?: () => void }
  | { kind: 'extra'; extra: string });

/** An old place inside a building: a Directory link (`data-go` keeps its id) that opens it directly. */
export interface HubLink { id: string; name: string; line: string; todo: number; place?: (typeof BUILDINGS)[number]; extra?: TownExtra }

export interface HubCard {
  id: HubId;
  name: string;
  /** The facade the street and the card draw (the lead: reuse the existing art; a stand-in until the new art lands). */
  art: TownArtId | 'lot';
  /** "Opens after Dungeon 1" while the building is closed: no action, a fenced lot on the street. */
  locked?: string;
  /** Not on the street, the cards or the Directory (the Store while its switch is off). */
  hidden?: boolean;
  status: string;
  /** Things waiting inside (its places' to-dos): the badge shows only when this is above 0. */
  badge: number;
  action: HubAction | null;
  /** A small secondary action beside the primary (the Dungeons card's Collect), never the loud button. */
  chip?: HubAction;
  /** The frame each `state` part of the facade shows (its place's state: the Treasury's crates, the Memo's notes). */
  frames?: Record<string, number>;
  /** Where the card body goes (the building's page); an `extra` opens a v1.0 feature instead. */
  target: NavTarget | null;
  extra?: string;
  links: HubLink[];
}

interface HubDef {
  id: HubId; name: string; art: TownArtId | 'lot';
  /** The place whose page is the building's own (its facade state reads the status), if any. */
  home?: TownArtId;
  /** The old places and Directory rows folded in here (buildings.ts ids, then extras.ts ids). */
  places: readonly TownArtId[]; extras: readonly string[];
  target: NavTarget | null; extra?: string;
  /** The rollout department that opens the whole building (none: open from the first minute). */
  feature?: FeatureId;
  card: (c: CompanyState, now: number, today: string, f: (id: TownArtId) => FacadeState) => { status: string; action: HubAction | null; chip?: HubAction };
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const safe = <T,>(f: () => T, or: T): T => { try { return f(); } catch { return or; } };

/** Train ×Max: the cheapest next level of any core attribute, again and again, while gold and the rank cap allow. */
export function trainMax(c: CompanyState): CompanyState {
  const cap = rankCap(c.rank);
  for (let i = 0; i < 2000; i++) {
    let best: (typeof CORES)[number] | null = null, price = Infinity;
    for (const core of CORES) { const next = c.attributes[core] + 1; if (next > cap) continue; const p = attributeCost(next, c.rank); if (p < price) { price = p; best = core; } }
    if (!best || c.gold < price) break;
    c = buyAttribute(c, best);
  }
  return c;
}
/** What Train ×Max buys: its levels and their summed price (never the wallet's difference, which rounds past 2^53). */
export function trainMaxCost(c: CompanyState): { levels: number; gold: number } {
  const after = safe(() => trainMax(c), c);
  let levels = 0, gold = 0;
  for (const core of CORES) for (let l = c.attributes[core] + 1; l <= after.attributes[core]; l++) { levels++; gold += attributeCost(l, c.rank); }
  return { levels, gold };
}
/** Claim every finished Briefing job (the Notice Board's Claim). */
export function claimBriefing(c: CompanyState, today: string): CompanyState {
  let next = ensureDaily(c, today);
  next.daily?.objectives.forEach((o, i) => { if (!next.daily!.claimed[i] && objectiveDone(next, o)) next = safe(() => claimObjective(next, i), next); });
  return next;
}

/** S5's Competitor Analysis room (its own room since 616419d4). */
const SITE_VISIT: NavTarget = { room: 'competitor' };
const HIRE: NavTarget = { room: 'hire' };

export const HUB: readonly HubDef[] = [
  // Where the work happens: the boards, raids and Defend, Remodel and (preview) the Endless Dungeon.
  { id: 'dungeons', name: 'Dungeons', art: 'elevator', home: 'elevator', places: ['elevator'], extras: ['endless', 'remodel'], target: { room: 'dungeons' },
    card: (c, now, _t, f) => {
      const away = awaySummary(c, now); const d = defendState(c);
      // The lead: Resume or Defend is always the card's primary; waiting takings are a small Collect chip beside it
      // ("Collect never leads"). A blocked Defend shows its own one-tap fix, as the bar's Defend does.
      const action: HubAction = d.mode === 'resume' ? { kind: 'defend', label: 'Resume' }
        : d.mode === 'blocked' && d.fix ? (d.fix.kind === 'hire' ? { kind: 'nav', label: d.fix.label, target: HIRE } : { kind: 'run', label: d.fix.label, price: 'Free', run: (x, t) => runFix(x, d.fix!, t), sound: 'level' })
        : { kind: 'defend', label: 'Defend' };
      const chip: HubAction | undefined = away.meaningful && !c.raid ? { kind: 'run', label: 'Collect', price: abbreviate(away.gold), run: (x, t) => collectAll(x, t), sound: 'coin' } : undefined;
      return { status: c.raid ? `Raid paused · Dungeon ${c.raid.dungeon}` : f('elevator').status, action, chip };
    } },
  // The staff club: the crew, HR's mergers, Careers and the Temp Agency.
  { id: 'mixer', name: 'Monster Mixer', art: 'lot', places: ['mergers', 'training', 'tempagency'], extras: [], target: { room: 'crew' },
    card: c => {
      const front = frontierOf(c); const idle = breakRoom(c).length;
      const empty = c.raid?.dungeon === front.n ? 0 : emptyDesks(dungeonOf(c, front.n), c);
      const merges = c.raid || !isUnlocked(c, 'merging') ? 0 : safe(() => autoMergeMonsters(c).merges.length, 0);
      const careers = isUnlocked(c, 'careers') ? c.monsters.filter(m => !m.career && m.level >= CAREER_UNLOCK_LEVEL).length : 0;
      // Hiring stays at the Tavern until the Mixer's page takes it (one place offers it, never two).
      const action: HubAction | null = idle > 0 && empty > 0 ? { kind: 'run', label: 'Post idle', price: 'Free', run: x => autoStaff(x, frontierOf(x).n), sound: 'tap' }
        : merges ? { kind: 'nav', label: `Merge ${merges}`, target: { room: 'crew' }, prepare: () => requestCrew('merge') }
        : careers ? { kind: 'nav', label: `Careers ${careers}`, target: { room: 'crew' }, prepare: () => requestCrew('careers') }
        : empty > 0 && isUnlocked(c, 'temp_agency') ? { kind: 'nav', label: 'Temp Agency', target: { room: 'dungeons' }, prepare: requestTempAgency } : null;
      return { status: `${plural(c.monsters.length, 'monster')} · ${idle} idle`, action };
    } },
  // Adventurers: the heroes you beat, their Case Files, Competitor Analysis. Until its page lands, the card body opens
  // today's Tavern room (monster applicants), which the Monster Mixer's page takes over.
  { id: 'tavern', name: 'Tavern', art: 'tavern', home: 'tavern', places: ['tavern', 'competitor'], extras: ['case_files', 'bestiary'], target: { room: 'tavern' }, // S3: the card opens S5's Tavern; its Hire action is the Mixer's
    card: (c, now, _t, f) => {
      const v = c.siteVisit; const visits = isUnlocked(c, 'site_visits') && !previewOnly(c, 'site_visits');
      const vouchers = visits && !v ? safe(() => vouchersHeld(c, now), 0) : 0;
      const freeHire = c.tavern.candidates.length > 0 && hirePrice(c) === 0;
      const action: HubAction | null = visits && v ? (v.stage === 'over' ? { kind: 'nav', label: 'File report', target: SITE_VISIT } : { kind: 'nav', label: 'Continue', price: `Day ${v.day}`, target: SITE_VISIT })
        : vouchers ? { kind: 'nav', label: 'Send', price: plural(vouchers, 'voucher'), target: SITE_VISIT }
        : c.tavern.candidates.length ? { kind: 'nav', label: 'Hire', price: freeHire ? 'Free' : `${abbreviate(hirePrice(c))} gold`, target: HIRE } : null;
      const status = visits && v ? (v.stage === 'over' ? 'The visit is over · report to file' : `Day ${v.day} on the Site Visit`)
        : vouchers ? `${plural(vouchers, 'travel voucher')} · a visit can start` : f('tavern').status;
      return { status, action };
    } },
  // Everything gear: the stockroom, the Forge and the Treasury's chests.
  { id: 'blacksmith', name: 'Blacksmith', art: 'forge', places: ['forge', 'treasury'], extras: [], target: { room: 'gear', gear: 'inventory' },
    card: c => {
      // The same count as Gear's own Equip best and the fix dock (autoEquip), so the card and the room never disagree.
      const better = c.raid ? 0 : safe(() => autoEquip(c).changes.length, 0);
      return { status: better ? `${plural(better, 'upgrade')} to equip` : `${plural(c.inventory.length, 'item')} in the stockroom`,
        action: better ? { kind: 'run', label: 'Equip best', price: String(better), run: x => autoEquip(x).company, sound: 'tap' } : null };
    } },
  // The company and its money: rank and training, Branch Offices, the Boardroom, the Investor Buyout.
  { id: 'headoffice', name: 'Head Office', art: 'headoffice', home: 'headoffice', places: ['headoffice', 'branches', 'boardroom', 'shareholders'], extras: [], target: { room: 'hq' },
    card: (c, now) => {
      const cleared = c.dungeons.some(d => d.cleared);
      const plan = cleared ? safe(() => levelAllPlan(c, Infinity, now), null) : null;
      const review = c.rank < MAX_RANK && canPromote(c.attributes, c.rank) && c.counters.raidsWon >= reviewRaids(c.rank);
      const train = plan?.buys.length || review ? null : trainMaxCost(c);
      const action: HubAction | null = plan?.buys.length ? { kind: 'run', label: 'Level up best', price: abbreviate(plan.cost), run: (x, t) => levelAll(x, Infinity, t), sound: 'rankup' }
        : review ? { kind: 'nav', label: 'Promotion', target: { room: 'company' } }
        : train?.levels ? { kind: 'run', label: 'Train ×Max', price: train.gold ? abbreviate(train.gold) : 'Free', run: x => trainMax(x), sound: 'level' } : null;
      return { status: [cleared ? `${abbreviate(totalTakings(c))}/h` : null, `Rank ${c.rank}`].filter(Boolean).join(' · '), action };
    } },
  // Today's jobs and rewards: S6's Notice Board page (the Briefing, Board Meetings, memos, (preview) live events). The card
  // reads the engine directly: S6's notices.ts also loads the Help questions, which would push them into the entry bundle.
  { id: 'noticeboard', name: 'Notice Board', art: 'noticeboard', home: 'noticeboard', places: ['noticeboard'], extras: ['board_meeting', 'events'], target: { room: 'notices' }, feature: 'daily_briefing', // S6's Notice Board page
    card: (c, now, today, f) => {
      const ready = c.daily?.date === today ? claimableCount(c) : 0;
      const env = isUnlocked(c, 'board_meetings') && !previewOnly(c, 'board_meetings') ? safe(() => envelopesHeld(c, now), 0) : 0;
      const action: HubAction | null = ready ? { kind: 'run', label: 'Claim', price: `${ready * 5} gems`, run: x => claimBriefing(x, today), sound: 'coin' }
        : env ? { kind: 'nav', label: 'Open', price: plural(env, 'envelope'), target: { room: 'company', company: 'board_meeting' } } : null;
      return { status: f('noticeboard').status, action };
    } },
  // The small seventh shop at the end of the street (preview, behind its switch).
  { id: 'store', name: 'Store', art: 'store', places: [], extras: ['store'], target: null, extra: 'store', card: () => ({ status: 'Chests and contracts for gold and souls', action: null }) },
];

/** Every hub building with what its card says now (Store hidden while its switch is off). */
export function hubCards(c: CompanyState, now: number, today: string): HubCard[] {
  const facades = new Map(BUILDINGS.map(b => [b.id, facadeOf(b, c, now, today)] as const));
  const f = (id: TownArtId) => facades.get(id)!;
  const shown = (x: TownExtra) => safe(() => x.shown(c), false);
  return HUB.map(h => {
    const links: HubLink[] = [];
    for (const id of h.places) {
      const b = BUILDINGS.find(x => x.id === id)!; const s = f(id);
      if (s.hidden || s.locked) continue;
      if (id !== h.home) links.push({ id, name: b.name, line: s.status, todo: todoOf(s), place: b });
    }
    for (const id of h.extras) {
      const x = TOWN_EXTRAS.find(e => e.id === id); if (!x || !shown(x)) continue;
      if (id !== h.extra) links.push({ id, name: x.name, line: safe(() => x.line(c), ''), todo: safe(() => x.todo(c), 0), extra: x });
    }
    const homeTodo = h.home ? todoOf(f(h.home)) : h.extra ? safe(() => TOWN_EXTRAS.find(e => e.id === h.extra)!.todo(c), 0) : 0;
    const badge = homeTodo + links.reduce((n, l) => n + l.todo, 0);
    const frames = h.art !== 'lot' && facades.has(h.art) ? f(h.art).frames : undefined;
    const card = { id: h.id, name: h.name, art: h.art, target: h.target, extra: h.extra, links, badge, frames };
    if (h.extra && !h.home) { const x = TOWN_EXTRAS.find(e => e.id === h.extra); if (!x || !shown(x)) return { ...card, hidden: true, status: '', action: null }; }
    const locked = h.feature && !isUnlocked(c, h.feature) ? opensAtLabel(h.feature) : undefined;
    if (locked) return { ...card, locked, status: locked, action: null, badge: 0 };
    const said = safe(() => h.card(c, now, today, f), { status: h.name, action: null as HubAction | null });
    // The lead: every card carries a button, never a blank. With nothing to do on the card, it is Open (the building).
    const open: HubAction | null = h.target ? { kind: 'nav', label: 'Open', target: h.target } : h.extra ? { kind: 'extra', label: 'Open', extra: h.extra } : null;
    return { ...card, ...said, action: said.action ?? open };
  });
}

/** During Dungeon 1 the Town shows only what is open (doc 74 R8). */
export const duringFirstDungeon = (c: CompanyState): boolean => !dungeonOf(c, 1).cleared;

/**
 * The buildings the Town shows, in the fixed order. E6's walkthrough: while it runs, the Tavern opens at its beat and
 * every other building waits for its end; during Dungeon 1 a closed building is hidden, not fenced (doc 74 R8).
 */
export function hubShown(c: CompanyState, cards: readonly HubCard[]): HubCard[] {
  const intro = duringFirstDungeon(c);
  const allowed = (h: HubCard) => h.id === 'dungeons' || introAllows(c, h.id === 'tavern' ? 'town_tavern' : 'town_others');
  const out = cards.filter(h => !h.hidden && allowed(h) && !(intro && h.locked));
  // Never an empty Town: before the walkthrough's Tavern beat, Dungeons stands alone.
  return out.length ? out : cards.filter(h => h.id === 'dungeons');
}

/** Where the street opens: the remembered building, else the first with its action ready to take, else Dungeons. */
export function startHub(cards: readonly HubCard[], last: HubId | null): number {
  const back = last ? cards.findIndex(h => h.id === last) : -1;
  if (back >= 0) return back;
  return Math.max(0, cards.findIndex(h => h.id === 'dungeons'));
}
