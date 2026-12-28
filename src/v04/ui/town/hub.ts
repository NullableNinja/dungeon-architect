// The Town hub (the navigation case study, approved by Tommy 2026-12-27): six buildings, one job each, plus the Store in
// preview. The street at the top shows their facades; below it each building is a card with its status, a badge only
// when something waits, and its one-tap action with the price. The card body opens the building's page.
// Every old place folds into one building (its `members`), so its to-dos count on that card and its Directory link sits
// under it. Pure selectors over the company: every action is the engine's own call or a navigation.
import type { CompanyState } from '../../engine/company';
import { awaySummary, collectAll } from '../../engine/away';
import { abbreviate } from '../../engine/format';
import { levelAll, levelAllPlan, totalTakings } from '../../engine/branches';
import { DAILY_REWARD } from '../../engine/daily';
import { claimBriefing, noticesSummary } from '../notices/summary';
import { blacksmithCard } from '../blacksmithCard';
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
import { competitorStatus, ladderCard } from '../hq/competitorStatus';
import { introAllows } from '../../engine/intro/progress';
import { ACT_GATES, actsAllows } from '../../engine/acts/state';
import { defendState, frontierOf, runFix } from '../defend';
import type { NavTarget } from '../rooms';
import { BUILDINGS, facadeOf, todoOf, type FacadeState, type TownArtId } from './buildings';
import { TOWN_EXTRAS, type TownExtra } from './extras';

export type HubId = 'dungeons' | 'mixer' | 'tavern' | 'blacksmith' | 'headoffice' | 'noticeboard' | 'store' | 'events';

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
  /** Building levels (docs/92, preview `buildingLevels`): its level and next-unlock line (town/levels.ts). */
  lv?: { level: number; line: string };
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
  card: (c: CompanyState, now: number, today: string, f: (id: TownArtId) => FacadeState) => { status: string; action: HubAction | null; chip?: HubAction; badge?: number };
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
/** The Act 1 Tavern's closed sign (docs/90, E6). */
export const TAVERN_ACT1 = `Under new management · opens after Dungeon ${ACT_GATES.dungeonsCleared}`;
const SITE_VISIT: NavTarget = { room: 'competitor' };
/** Hiring is the Monster Mixer's Recruit section (the lead, 2026-12-27; S3 moves every hire there). */
const HIRE: NavTarget = { room: 'crew' };
const hire = (label: string, price?: string): HubAction => ({ kind: 'nav', label, price, target: { room: 'crew', section: 'recruit' } });

export const HUB: readonly HubDef[] = [
  // Where the work happens: the boards, raids and Defend, Remodel and (preview) the Endless Dungeon.
  { id: 'dungeons', name: 'Dungeons', art: 'elevator', home: 'elevator', places: ['elevator'], extras: ['endless', 'remodel'], target: { room: 'dungeons' },
    card: (c, now, _t, f) => {
      const away = awaySummary(c, now); const d = defendState(c);
      // The lead: Resume or Defend is always the card's primary; waiting takings are a small Collect chip beside it
      // ("Collect never leads"). A blocked Defend shows its own one-tap fix, as the bar's Defend does.
      const action: HubAction = d.mode === 'resume' ? { kind: 'defend', label: 'Resume' }
        : d.mode === 'blocked' && d.fix ? (d.fix.kind === 'hire' ? hire(d.fix.label) : { kind: 'run', label: d.fix.label, price: 'Free', run: (x, t) => runFix(x, d.fix!, t), sound: 'level' })
        : { kind: 'defend', label: 'Defend' };
      const chip: HubAction | undefined = away.meaningful && !c.raid ? { kind: 'run', label: 'Collect', price: abbreviate(away.gold), run: (x, t) => collectAll(x, t), sound: 'coin' } : undefined;
      return { status: c.raid ? `Raid paused · Dungeon ${c.raid.dungeon}` : f('elevator').status, action, chip };
    } },
  // The staff club: recruiting (the Recruit section), the crew, HR's mergers, Careers and the Temp Agency.
  { id: 'mixer', name: 'Monster Mixer', art: 'mixer', places: ['mergers', 'training', 'tempagency'], extras: [], target: { room: 'crew' },
    card: (c, _now, _t, f) => {
      const front = frontierOf(c); const idle = breakRoom(c).length;
      const empty = c.raid?.dungeon === front.n ? 0 : emptyDesks(dungeonOf(c, front.n), c);
      const merges = c.raid || !isUnlocked(c, 'merging') ? 0 : safe(() => autoMergeMonsters(c).merges.length, 0);
      const careers = isUnlocked(c, 'careers') ? c.monsters.filter(m => !m.career && m.level >= CAREER_UNLOCK_LEVEL).length : 0;
      const candidates = c.tavern.candidates.length, freeHire = candidates > 0 && hirePrice(c) === 0;
      // The lead's order: Post idle first, then a hire, then mergers and careers, then the Temp Agency.
      const action: HubAction | null = idle > 0 && empty > 0 ? { kind: 'run', label: 'Post idle', price: 'Free', run: x => autoStaff(x, frontierOf(x).n), sound: 'tap' }
        : freeHire ? hire('Hire', 'Free')
        : merges ? { kind: 'nav', label: `Merge ${merges}`, target: { room: 'crew', section: 'mergers' } }
        : careers ? { kind: 'nav', label: `Careers ${careers}`, target: { room: 'crew', section: 'careers' } }
        : empty > 0 && isUnlocked(c, 'temp_agency') ? { kind: 'nav', label: 'Trial shifts', target: { room: 'crew', section: 'trials' } }
        : candidates ? hire('Hire', `${abbreviate(hirePrice(c))} gold`) : null;
      // Its badge: the free hire (once the Tavern's to-do) plus its places' to-dos.
      const badge = (freeHire ? 1 : 0) + (['mergers', 'training', 'tempagency'] as const).reduce((n, id) => n + todoOf(f(id)), 0);
      return { status: `${plural(c.monsters.length, 'monster')} · ${idle} idle`, action, badge };
    } },
  // Adventurers: S5's Tavern page (Competitor Analysis, Field Agents, Case Files). Its action is Competitor Analysis's.
  { id: 'tavern', name: 'Tavern', art: 'tavern', home: 'tavern', places: ['tavern', 'competitor'], extras: ['case_files', 'bestiary'], target: { room: 'tavern' },
    card: (c, now) => {
      // S5's own read (ui/hq/competitorStatus.ts, a leaf: no rival-ladder engine): the visit's primary while one runs or
      // waits to be filed, else "Run Level N" (or "Farming · Level N") with the rival ladder on, else Start a Site Visit.
      const s = competitorStatus(c, now); const ladder = s.stage === 'none' ? ladderCard(c) : null;
      const vouchers = s.stage === 'none' ? safe(() => vouchersHeld(c, now), 0) : 0;
      const action: HubAction | null = s.stage === 'report' || s.stage === 'visit' ? { kind: 'nav', label: s.primary, target: SITE_VISIT }
        : ladder ? { kind: 'nav', label: ladder.farming ? `Farming · Level ${ladder.farming}` : `Run Level ${ladder.next}`, target: { room: 'tavern', section: 'competitor' } }
        : vouchers ? { kind: 'nav', label: s.primary, price: plural(vouchers, 'voucher'), target: SITE_VISIT } : null;
      const status = s.stage === 'report' ? 'The visit is over · report to file' : s.stage === 'visit' ? `Day ${s.day} on the Site Visit`
        : vouchers ? `${plural(vouchers, 'travel voucher')} · a visit can start` : s.stage === 'locked' ? 'Adventurers and Case Files' : 'Adventurers, rivals and Case Files';
      return { status, action };
    } },
  // Everything gear: S4's Blacksmith page. Its card is S4's own read (ui/blacksmithCard.ts, engine-only): Equip best
  // when better spares wait, else the Forge's best affordable upgrade, so the card and the page never disagree.
  { id: 'blacksmith', name: 'Blacksmith', art: 'forge', places: ['forge', 'treasury'], extras: [], target: { room: 'blacksmith' },
    card: c => {
      const b = blacksmithCard(c);
      return { status: b.status, action: b.action ? { kind: 'run', label: b.action.label, run: x => b.action!.apply(x), sound: 'tap' } : null };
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
  // Today's jobs and rewards: S6's Notice Board page (the Briefing, Board Meetings, memos, (preview) live events). Its
  // line, its count and its Claim are S6's own leaf read (ui/notices/summary.ts, engine-only), so card and page agree.
  { id: 'noticeboard', name: 'Notice Board', art: 'noticeboard', home: 'noticeboard', places: ['noticeboard'], extras: ['board_meeting'], target: { room: 'notices' }, feature: 'daily_briefing',
    card: (c, now, today) => {
      const s = noticesSummary(c, now, today); const ready = s.briefing.ready, env = s.board.envelopes;
      const action: HubAction | null = ready ? { kind: 'run', label: 'Claim', price: `${ready * DAILY_REWARD.perObjective} gems`, run: x => claimBriefing(x, today), sound: 'coin' }
        : env || s.board.letter ? { kind: 'nav', label: 'Open', price: env ? plural(env, 'envelope') : 'a letter', target: { room: 'notices', section: 'board_meetings' } } : null;
      return { status: s.line, action, badge: s.waiting };
    } },
  // The small seventh shop at the end of the street (preview, behind its switch).
  { id: 'store', name: 'Store', art: 'store', places: [], extras: ['store'], target: null, extra: 'store', card: () => ({ status: 'Chests and contracts for gold and souls', action: null }) },
  // A1 (lead, 2026-12-27; Codex S4 #144): Live Events gets its own place on the street with its painted facade (town.events,
  // shredder cels as the `shred` part). Like the Store it is hidden while its extra is (switch `liveEvents` off, or no event open).
  { id: 'events', name: 'Events', art: 'events', places: [], extras: ['events'], target: null, extra: 'events',
    card: c => ({ status: safe(() => TOWN_EXTRAS.find(e => e.id === 'events')!.line(c), 'Events'), action: null }) },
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
    // C3 three acts (preview, `acts`; Tommy 2026-12-27): in Act 1 the Tavern is closed "Under new management" until the
    // Dungeon 3 clear (E6's engine/acts/state.ts). With the switch off, actsAllows is always true: live is unchanged.
    if (h.id === 'tavern' && !actsAllows(c, 'tavern')) return { ...card, locked: TAVERN_ACT1, status: TAVERN_ACT1, action: null, badge: 0 };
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
  // E6: the Mixer lights at b4 (its free hire), the Tavern at b11 (the heroes), the rest at the walkthrough's end.
  // The Act 1 Tavern (closed by the acts, not the walkthrough) still stands on the street, fenced with its sign, once the
  // walkthrough is over; `town_heroes` alone would hide it.
  const actClosed = (h: HubCard) => h.id === 'tavern' && h.locked === TAVERN_ACT1;
  const allowed = (h: HubCard) => h.id === 'dungeons' || (actClosed(h) ? introAllows(c, 'town_others')
    : introAllows(c, h.id === 'mixer' ? 'town_mixer' : h.id === 'tavern' ? 'town_heroes' : 'town_others'));
  // The lead (docs/92): building levels never reveal what Dungeon 1 hides. A building that opens with a department (the
  // Notice Board's Daily Briefing) stays off the street during Dungeon 1 even when levels have unlocked that department.
  const d1Closed = (h: HubCard) => intro && (!!h.locked || !!HUB.find(x => x.id === h.id)?.feature);
  const out = cards.filter(h => !h.hidden && allowed(h) && !d1Closed(h));
  // Never an empty Town: before the walkthrough's Tavern beat, Dungeons stands alone.
  return out.length ? out : cards.filter(h => h.id === 'dungeons');
}

/**
 * docs/93: the building GO's top task is about, by the task's id (GoBar publishes only the id). Raids, Defend and
 * dungeon upgrades are Dungeons; hires and posting are the Mixer; training and promotion are Head Office; gear is the
 * Blacksmith; the briefing is the Notice Board; case files are the Tavern. Anything else: no preference.
 */
const GO_TASK_HUB: readonly (readonly [RegExp, HubId])[] = [
  [/^(defend|defend-fix|resume-raid|in-raid|collect|supervisor-permanent|supervisor|upgrade|boss|boss-desk|chair|raid|clear|replay)(:|$)/, 'dungeons'],
  [/^(post-idle|free-hire|hire|merge|merger|careers|recruit|post|staff|temps)(:|$)/, 'mixer'],
  [/^(train-free|train-round|train|promote|branch|boardroom)(:|$)/, 'headoffice'],
  [/^(equip|forge|gear)(:|$)/, 'blacksmith'],
  [/^(briefing|board-meeting|notices)(:|$)/, 'noticeboard'],
  [/^(case-files|casefile|competitor|ladder|site-visit)(:|$)/, 'tavern'],
];
/** GoBar's ids: the next-step ids, `advice:<kind>` (the fix that moves the odds) and the engine goals (`train:…`, `upgrade:…`). */
export const goTaskHub = (id: string | null | undefined): HubId | null => {
  if (!id) return null;
  const k = id.startsWith('advice:') ? id.slice(7) : id;
  return GO_TASK_HUB.find(([re]) => re.test(k))?.[1] ?? null;
};

/** Where the street opens: GO's building (docs/93, when given), else the remembered building, else Dungeons. */
export function startHub(cards: readonly HubCard[], last: HubId | null, prefer: HubId | null = null): number {
  const go = prefer ? cards.findIndex(h => h.id === prefer) : -1;
  if (go >= 0) return go;
  const back = last ? cards.findIndex(h => h.id === last) : -1;
  if (back >= 0) return back;
  return Math.max(0, cards.findIndex(h => h.id === 'dungeons'));
}
