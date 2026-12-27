// Company HQ, the one hub (Redesign v2 doc 69 step 5, Lane 4 prototype `hq`; S5 in doc 78): the rank card with its
// cap lock (L1), the Silent Partners card that is never hidden (L5: count, live "Sell now" estimate, when it is worth
// it, what they do), one in-tray of every free claim, four department tiles (Branch Offices, Boardroom, Silent
// Partners, Memo; merge map), the departments' inner rooms filed under them until the Boardroom and Memo rooms land,
// then Gear and Remodel, and search. Dungeons, Crew, the Tavern, the Forge, the Handbook and Settings live in the bar, the Town and the Menu (S6). Every HQ destination stays reachable by its `data-hq` id. Red means free and lives in the in-tray only (D1 rule 5: every red dot in
// one place), so tiles and chips carry neutral counts. Clock out is gone: an empty in-tray says when it is a good place to
// stop. Presentation only; every claim is the engine's own action.
import { lazy, Suspense, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import { PAGE_IDS } from '../../engine/album';
import { activeDirective, envelopesHeld, letterAwaiting } from '../../engine/boardMeeting';
import { DEFAULT_WINDOW, levelAll, levelAllPlan, totalTakings } from '../../engine/branches';
import { ANY_WINDOW, levelAllLine } from './BranchOfficesRoom';
import { EMPIRE_RULES } from '../../engine/branchRules';
import { rankTitle } from '../../engine/content';
import { claimedCount } from '../../engine/daily';
import { MAX_RANK } from '../../engine/data';
import { OFFLINE, reviewRaids } from '../../engine/data05';
import { abbreviate } from '../../engine/format';
import { careerView, rankGoalLine } from '../../engine/promotion'; // E8: the next rank's goal in time
import { BRANCHES, NODES_PER_BRANCH, talentsOwned } from '../../engine/talents';
import { isUnlocked, nextLocked, type FeatureId } from '../../engine/unlocks';
import { introAllows } from '../../engine/intro';
import { lockText } from './locks';
export { lockText };
import type { Act } from '../act';
import { RankBadge, UiIcon, type UiIconName } from '../art';
import { requestBranchOffices } from '../empire/branchRequest';
import { claimMoment } from '../reward/moments';
import { withReward } from '../reward/store';
import { EVERYTHING, type HqGroup, type HqRow, type NavTarget } from '../rooms';
import { reviewProgress } from '../shell/Hud';
import { play } from '../sound';
import { collect } from '../system/collect';
import { commit } from '../system/feel';
import { Icon } from '../system/primitives';
import { claimable, claimAll, inTray, type TrayItem } from './inTray';
import { BUYOUT } from '../../engine/buyout';
import { THEME_IDS } from '../../engine/types';
import { rankCapInfo } from './caps';
import { partnerPct, partnersEstimate, type PartnersEstimate } from './partners';
import { LockChip, PartnerChip } from '../kit';
import { ladderOn } from '../../engine/rivalLadder';
import { MarketIntel } from './MarketIntel'; // the lead's Sell market intel (E9), while the rival ladder is on
import { DialogScope } from '../focus';
import { FranchiseEditor } from '../lazyScreens'; // Remodel's own chunk, loaded when opened
import { permitsLeft } from '../../engine/franchise';
import { frontierOf } from '../defend'; // K1's kit: one lock style (L1), the partners chip (doc 70 §3.4)
import { EndlessCard } from '../endless/EndlessCard'; // E2: tiny and eager-safe; hides itself while the switch is off
import { divisionsUnlocked } from '../../engine/divisions';
import { featureOn } from '../../engine/features';
import { uxNextTask } from '../ux2/nowSteps'; // K1 Phase 3.3: one ranking (GO's), not the in-tray's own
import { runStep } from '../help/runStep';
import { openEvents } from '../liveEvents/store';
import type { NextStep } from '../../engine/nextStep';
import { competitorStatus } from './competitorStatus';
import { CareerSheet } from './CareerSheet';
import { BranchOfficesRoom } from './BranchOfficesRoom';
import { Boardroom, type BoardroomSection } from './Boardroom';
import { SilentPartners } from '../Buyout';
import { announce } from '../a11y/announce';
import './hq.css';

const EndlessOverlay = lazy(() => import('../endless/EndlessScreen').then(m => ({ default: m.EndlessOverlay }))); // E2: its own chunk

/**
 * E2 / doc 71 merge map: the Postal and Kitchen divisions retire into the Endless Dungeon as six boards. A player who
 * had divisions gets one small hand-off card; nothing of theirs moves (company.divisions stays as it is).
 */
export function DivisionsHandoff({ company, onOpen }: { company: CompanyState; onOpen: () => void }) {
  if (!featureOn('endless') || !divisionsUnlocked(company)) return null;
  return <section className="hq-handoff" aria-label="Divisions" data-divisions-handoff>
    <p>The Postal and Kitchen divisions are now Endless boards.</p>
    <EndlessCard company={company} onOpen={onOpen} />
  </section>;
}

export interface DeskTile { id: string; name: string; icon: UiIconName; value: string; caption: string; note?: string; target: NavTarget; feature?: FeatureId; locked?: string; branches?: boolean }

/** The nine tiles: icon, name, one number (and at most one short note). Neutral counts: the free claims live in the tray. */
export function deskTiles(c: CompanyState, rows: Record<string, HqRow>, now: number): DeskTile[] {
  const row = (id: string) => rows[id]!;
  const tile = (id: string, value: string, caption: string, note?: string): DeskTile => {
    // the tile's name is the department's own (two are shortened to fit three across at 360 px)
    const r = row(id);
    return { id, name: r.name, icon: r.icon, value, caption, note, target: r.target, feature: r.feature, locked: r.locked };
  };
  const cleared = c.dungeons.filter(d => d.cleared).length;
  const ready = cleared > 0 && levelAllPlan(c, DEFAULT_WINDOW, now, 40).buys.length > 0;
  const envelopes = isUnlocked(c, 'board_meetings') ? envelopesHeld(c, now) : 0, directive = activeDirective(c);
  const letter = isUnlocked(c, 'board_meetings') && letterAwaiting(c, now); // opened, not yet answered: still pending
  const visit = c.siteVisit;
  return [
    { id: 'branches', name: 'Branch Offices', icon: 'floor', value: `${abbreviate(totalTakings(c))}/h`, caption: 'takings', note: ready ? 'Level all ready' : undefined,
      target: { room: 'company' }, branches: true, locked: cleared ? undefined : 'Opens with your first cleared dungeon' },
    letter ? tile('board_meeting', '1', 'letter awaiting your answer', envelopes ? `+${envelopes} sealed` : undefined) : tile('board_meeting', directive && !envelopes ? `${directive.raidsLeft}` : `${envelopes}`, directive && !envelopes ? `raid${directive.raidsLeft === 1 ? '' : 's'} left` : `envelope${envelopes === 1 ? '' : 's'}`),
    tile('briefing', `${claimedCount(c)}/3`, 'claimed today'),
    tile('strategy_board', `${talentsOwned(c)}/${BRANCHES.length * NODES_PER_BRANCH}`, 'nodes', row('strategy_board').note),
    { ...tile('directors', `${(c.directors ?? []).length}`, 'on the board'), name: 'Directors' },
    tile('case_files', `${(c.albumClaimed ?? []).length}/${PAGE_IDS.length}`, 'pages closed'),
    tile('site_visit', visit ? (visit.stage === 'over' ? 'Report' : `Day ${visit.day}`) : `${c.exitVouchers ?? 0}`, visit ? (visit.stage === 'over' ? 'to file' : 'on the visit') : 'vouchers'),
    { ...tile('buyout', `${row('buyout').note?.replace(/\D+/g, '') || 0}`, 'shares offered'), name: 'Buyout' },
    tile('treasury', `${abbreviate(c.gems ?? 0)}`, 'gems'),
  ];
}

interface SearchHit { key: string; name: string; where: string; target: NavTarget; feature?: FeatureId; hq?: string }
/** Search: every HQ row and every Everything A to Z entry, matched on words (no new content). */
export function searchHq(q: string, rows: readonly HqRow[], c: CompanyState): SearchHit[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const all: SearchHit[] = [
    ...rows.map(r => ({ key: `hq:${r.id}`, name: r.name, where: r.locked ? r.locked : r.line, target: r.target, feature: r.feature, hq: r.id })),
    ...EVERYTHING.map(e => ({ key: `a-z:${e.name}`, name: e.name, where: e.where, target: e.target, feature: e.feature })),
  ];
  const seen = new Set<string>();
  return all.filter(h => {
    const text = `${h.name} ${h.where}`.toLowerCase();
    if (!words.every(w => text.includes(w)) || seen.has(h.name)) return false;
    if (h.feature && !isUnlocked(c, h.feature)) return false;
    seen.add(h.name); return true;
  }).slice(0, 6);
}

/**
 * Package C's Career review track (prototype 04 note: "Floor Manager · 4/9 · next review 18/25"), from the engine's own
 * `careerView`: the rank on the ladder, this rank's training levels and the review's raid wins.
 */
export function trackText(c: CompanyState): string {
  const v = careerView(c);
  if (v.atTop) return `Rank ${v.rank}/${MAX_RANK} · the top of the ladder`;
  if (v.ready) return `Rank ${v.rank}/${MAX_RANK} · review ready`;
  return `Rank ${v.rank}/${MAX_RANK} · training ${v.done}/${v.needed} · review ${Math.min(v.raids, v.review)}/${v.review}`;
}

/** A hub tile: name, what it is for (2–3 words), one status; locked tiles keep the purpose and say when. */
export interface HubTile { id: string; name: string; why: string; icon: UiIconName; status: string; count?: number; target: NavTarget; feature?: FeatureId; locked?: string; branches?: boolean }

/** The departments of the merge map after Branch Offices (its own card and room since Tommy's playtest): Boardroom (Directors + Strategy), Silent Partners, Memo. */
export function hubTiles(c: CompanyState, rows: Record<string, HqRow>, now: number, tray: readonly TrayItem[], p: PartnersEstimate = partnersEstimate(c)): HubTile[] {
  const cleared = c.dungeons.filter(d => d.cleared).length;
  const ready = cleared > 0 && levelAllPlan(c, DEFAULT_WINDOW, now, 40).buys.length > 0;
  const board = rows.strategy_board, dirs = rows.directors, memo = rows.briefing, buy = rows.buyout;
  const boardOpen = !!board && !board.locked, dirsOpen = !!dirs && !dirs.locked;
  const memoN = tray.filter(i => i.kind === 'briefing' || i.kind === 'envelope' || i.kind === 'case_file').length;
  return [
    { id: 'boardroom', name: 'Boardroom', why: 'Directors and strategy', icon: 'soul',
      status: dirsOpen ? `${(c.directors ?? []).length} of ${THEME_IDS.length} Lords` : `${talentsOwned(c)}/${BRANCHES.length * NODES_PER_BRANCH} nodes`,
      target: boardOpen ? board!.target : dirs?.target ?? { room: 'company' }, feature: boardOpen ? board!.feature : dirs?.feature,
      locked: boardOpen || dirsOpen ? undefined : lockText('strategy_board') },
    { id: 'partners', name: 'Investor Buyout', why: 'Sell, restart stronger', icon: 'promotion', status: p.offer > 0 ? `Offer: +${p.offer}` : `${p.held} held`,
      target: buy?.target ?? { room: 'company', company: 'buyout' }, feature: buy?.feature, locked: buy?.locked ? `Opens when you clear Dungeon ${p.unlockDungeon}` : undefined },
    { id: 'memo', name: 'Notice Board', why: 'Briefing, envelopes and memos', icon: 'handbook', status: memoN ? `${memoN} to claim` : 'All read', count: memoN || undefined,
      target: memo?.target ?? { room: 'notices' }, feature: memo?.feature, locked: memo?.locked && memo.feature ? lockText(memo.feature) : memo?.locked },
  ];
}

/** Q1-010: the one locked department to name ("Next: …"): Branch Offices first (the first clear), else the next in the rollout. */
export function nextHubTile(c: CompanyState, hub: readonly HubTile[]): HubTile | null {
  // Branch Offices (its own card now) opens with the first clear, before every department
  if (!c.dungeons.some(d => d.cleared)) return { id: 'branches', name: 'Branch Offices', why: 'Idle gold', icon: 'gold', status: '', target: { room: 'branches' }, locked: 'Opens when you clear Dungeon 1' };
  const shut = hub.filter(t => t.locked);
  if (!shut.length) return null;
  const id = nextLocked(c, shut.map(t => t.feature).filter((f): f is FeatureId => !!f));
  return shut.find(t => t.feature === id) ?? shut[0]!;
}

/** The rooms inside the departments, still one tap from HQ until the Boardroom and Memo rooms land (with their parent). */
const FILED: readonly [id: string, under: string][] = [
  ['strategy_board', 'Boardroom'], ['directors', 'Boardroom'], ['briefing', 'Notice Board'], ['board_meeting', 'Notice Board'], ['case_files', 'Head Office'], ['treasury', 'Town'], // site_visit: its own room and row (S5, Tommy)
];


/**
 * Branch Offices, HQ's first card (Tommy, 2026-12-26: "can't upgrade… why is it so hard to do anything?!"): the takings
 * an hour and one action, Collect when takings wait in the tray, else "Level up best" (the room's own rule). The card
 * opens the Branch Offices room.
 */
export function BranchCard({ company: c, act, now, tray, onOpen, onCollect }: { company: CompanyState; act: Act; now: number; tray: readonly TrayItem[]; onOpen: () => void; onCollect: (it: TrayItem, el: HTMLElement) => void }) {
  const cleared = c.dungeons.some(d => d.cleared);
  if (!cleared) return null;
  const take = tray.find(i => i.kind === 'collect');
  const plan = levelAllPlan(c, ANY_WINDOW, now);
  const supervised = c.dungeons.filter(d => d.manager).length;
  return <section className="hq-bo" aria-label="Branch Offices" data-branch-card>
    <button type="button" className="hq-bo-open ds-press" data-hq="branches" onClick={onOpen}>
      <UiIcon name="gold" /><span><b>Branch Offices</b><small>{abbreviate(totalTakings(c))}/h gold · {supervised} supervisor{supervised === 1 ? '' : 's'}</small></span><span aria-hidden="true">›</span></button>
    {take ? <button type="button" className="ds-btn ds-btn--buy ds-press hq-bo-go" data-branch-collect onClick={e => onCollect(take, e.currentTarget)}>Collect {take.gold ? `${abbreviate(take.gold)} gold` : 'takings'}</button>
      : plan.buys.length ? <button type="button" className="ds-btn ds-btn--secondary ds-press hq-bo-go" data-branch-level onClick={() => act(x => levelAll(x, ANY_WINDOW, Date.now()), 'rankup')}>Level up best · {abbreviate(plan.cost)} gold<small>{levelAllLine(plan)}</small></button>
      : null}
  </section>;
}

/** The rank card: the title, the rank, the cap lock and two labelled meters (Lane 4: "Upgrades this rank", "Review"). */
export function RankCard({ company: c, onOpen }: { company: CompanyState; onOpen: () => void }) {
  const v = careerView(c), cap = rankCapInfo(c), review = reviewProgress(c);
  const raids = Math.min(v.raids, v.review);
  const goal = rankGoalLine(c); // "Rank 6: about 40 min of training"; the cap's own why shows instead while capped
  return <button type="button" className="hq-career hq-rank ds-press" data-hq="company" data-rank-card data-intro="hq-career" onClick={onOpen}>
    <span className="ds-ring hq-ring" style={{ ['--v' as string]: review }} aria-hidden="true"><RankBadge rank={c.rank} /></span>
    <span className="hq-career-copy">
      <b>{rankTitle(c.rank)}</b>
      <small className="hq-rank-of">Rank {c.rank} of {MAX_RANK}</small>
      <span className="hq-cap" data-rank-cap={cap.cap} data-capped={cap.capped || undefined} title={cap.why}>
        {cap.risesAt ? <LockChip kind="rank" cap={cap.cap} dungeon={cap.risesAt} /> : <LockChip what={cap.chip} />}</span>
      {cap.capped && <small className="hq-cap-why" data-cap-why>{cap.why}</small>}
      {!v.atTop && <span className="hq-meters">
        <span className="hq-meter" data-meter="upgrades"><span>Upgrades this rank</span><span>{v.done} of {v.needed}{v.done >= v.needed ? ' ✓' : ''}</span>
          <i className="hq-bar" aria-hidden="true"><i style={{ width: `${Math.min(100, (v.done / v.needed) * 100)}%` }} /></i></span>
        <span className="hq-meter" data-meter="review"><span>Review: raids repelled</span><span>{raids} of {v.review}{raids >= v.review ? ' ✓' : ''}</span>
          <i className="hq-bar is-review" aria-hidden="true"><i style={{ width: `${Math.min(100, (raids / Math.max(1, v.review)) * 100)}%` }} /></i></span>
      </span>}
      {goal && !cap.capped && <small className="hq-rank-goal" data-rank-goal>{goal}</small>}
      <span className="ds-sr">{trackText(c)}</span>
    </span>
    <span className="hq-go">Career ›</span>
  </button>;
}

const pctOf = (m: number) => `+${Math.round((m - 1) * 100).toLocaleString('en-US')}%`;
/**
 * Silent Partners, front and centre (Tommy: "the angel investors are mad hidden"; LANGUAGE L5): how many you hold and
 * what they add, the live "Sell now" estimate, whether it is worth selling (and if not, when), and what they do. The
 * card turns mustard when selling is worth it. Before the first offer it says when the investors arrive.
 */
export function PartnersCard({ company: c, onOpen, estimate }: { company: CompanyState; onOpen: () => void; estimate?: PartnersEstimate }) {
  const p = estimate ?? partnersEstimate(c);
  const what = `What they do: each partner adds +${partnerPct()}% to all gold, XP and monster stats, for good. Sell the company to get them.`;
  const when = p.worthIt ? 'worth it now' : p.worthItAt ? `worth it at Dungeon ${p.worthItAt}` : 'grows with every dungeon';
  const more = p.held > 0 ? ` (+${p.gainPct.toLocaleString('en-US')}% more)` : '';
  const open = () => onOpen();
  return <section className={`hq-partners${p.worthIt ? ' is-ready' : ''}${p.unlocked ? '' : ' is-locked'}`} data-partners-card aria-label="Investor Buyout"
    data-held={p.held} data-offer={p.offer} data-worth-it={p.worthIt || undefined}>
    <span className="hq-partners-n" aria-hidden="true"><b>{abbreviate(p.held)}</b><small>held</small></span>
    <span className="hq-partners-copy">
      {p.worthIt && <small className="hq-kicker">Worth it now</small>}
      <span className="hq-partners-t" data-partners-chip>{/* doc 70 §3.4: "Partners 34 · +102%", "Partners 0 · offer +34", "Investors: D5" */}
        <PartnerChip held={p.held} bonusPct={(p.multNow - 1) * 100} offer={p.held === 0 ? p.offer : undefined} open={p.unlocked || p.held > 0} opensAt={p.unlockDungeon} onOpen={open} /></span>
      {p.unlocked
        ? <span className="hq-partners-m" data-sell-now>Sell now: <b>+{abbreviate(p.offer)} partners</b> → {pctOf(p.multAfter)}{more} · {when}</span>
        : <LockChip what={`First offer when you clear Dungeon ${p.unlockDungeon}`} />}
      {p.worthIt && <small className="hq-partners-advice" data-advice>{p.multAfter >= 2 * p.multNow ? 'Good time to sell: this sale doubles your partners’ bonus.' : `Good time to sell: +${p.gainPct.toLocaleString('en-US')}% on everything.`}</small>}
      <small className="hq-partners-what">{what}</small>
    </span>
    <button type="button" className={`ds-btn ds-press hq-partners-go ${p.worthIt ? 'ds-btn--buy' : 'ds-btn--secondary'}`} data-hq="buyout" onClick={open}>{p.worthIt ? 'Review' : 'Open'}</button>
  </section>;
}

// E9 leapfrog (the lead's ruling): the Villains ↔ Heroes tug-of-war, lazy (it reads the hero roster and E8's caps); it
// renders nothing while `leapfrog` is off.
const SideGauge = lazy(() => import('../system/SideGauge'));

export function HqDesk({ company: c, act, now, today, groups, onGo, onAtoZ, after }: { company: CompanyState; act: Act; now: number; today: string; groups: HqGroup[];
  onGo: (t: NavTarget, feature?: FeatureId) => void; onAtoZ: () => void; /** the New departments tray */ after?: ReactNode }) {
  const rows = useMemo(() => Object.fromEntries(groups.flatMap(g => g.rows).map(r => [r.id, r])), [groups]);
  const items = useMemo(() => inTray(c, now, today), [c, now, today]);
  // K1 Phase 3.3 (one ranking): under the GO bar the in-tray's own ranking retires; Head Office shows the same three rows
  // as a long press on GO (H1's uxNextTask), each run the way GO runs it.
  const goBar = featureOn('goBar');
  const next = useMemo(() => (goBar ? uxNextTask(c, now, today, 3) : []), [goBar, c, now, today]);
  const tiles = useMemo(() => deskTiles(c, rows, now), [c, rows, now]);
  const partners = useMemo(() => partnersEstimate(c), [c]);
  const [filed, setFiled] = useState<{ id: string; label: string }[]>([]);
  const tray = useRef<HTMLElement>(null);
  const stamp = (it: { id: string; label: string }[]) => { setFiled(f => [...f, ...it]); window.setTimeout(() => setFiled(f => f.filter(x => !it.some(y => y.id === x.id))), 900); };
  const claimOne = (it: TrayItem, el: HTMLElement) => {
    if (it.go) { play('tap'); onGo(it.go); return; }
    if (it.run) { commit(el, 'tap', 'light'); act(x => it.run!(x, Date.now()), 'level'); return; }
    if (!it.claim) return;
    stamp([{ id: it.id, label: it.label }]);
    if (it.kind === 'collect') { collect({ from: el, gold: it.gold, souls: it.souls }, () => act(x => it.claim!(x, Date.now()))); return; }
    commit(el, 'claim', 'light');
    act(withReward(x => it.claim!(x, Date.now()), (b, a) => claimMoment(b, a, { key: `desk:${b.seed}:${it.id}:${Date.now()}`, title: it.label, stamp: 'CLAIMED' })));
  };
  const all = claimable(items);
  const claimEverything = (el: HTMLElement) => {
    const direct = items.filter(i => i.claim);
    if (!direct.length) return;
    stamp(direct.map(i => ({ id: i.id, label: i.label })));
    const pay = () => act(withReward(x => claimAll(x, direct, Date.now()), (b, a) => (direct.some(i => i.kind !== 'collect') ? claimMoment(b, a, { key: `desk-all:${b.seed}:${Date.now()}`, title: 'In-tray cleared', subtitle: `${direct.length} claimed`, stamp: 'CLAIMED' }) : null)));
    const money = direct.find(i => i.kind === 'collect');
    if (money) collect({ from: el, rows: [...(tray.current?.querySelectorAll('[data-tray-item] .hq-tray-go') ?? [])], gold: money.gold, souls: money.souls, press: 'medium' }, pay);
    else { commit(el, 'claim', 'medium'); pay(); }
  };
  const trayMin = Math.round((EMPIRE_RULES.branches ? EMPIRE_RULES.trayHours : OFFLINE.fullHours) * 60);
  const go = (t: NavTarget, feature?: FeatureId, branches?: boolean) => { play('tap'); onGo(t, feature); if (branches) requestBranchOffices(); };
  const byId = Object.fromEntries(tiles.map(t => [t.id, t]));
  // Remodel entry (S5): the floor plan of the frontier dungeon, one tap from HQ (it also stays on each dungeon).
  const [remodel, setRemodel] = useState(false);
  const [endless, setEndless] = useState(false); // E2's overlay, from the Divisions hand-off card
  const front = frontierOf(c), raidHere = c.raid?.dungeon === front.n;
  // Head Office (the six buildings, Tommy-approved 2026-12-26): one scrolling page of sections, no drawers. Rank (ladder,
  // training, promotion), Branch Offices (the room inline), Boardroom (Strategy Board and Directors), Investors (Silent
  // Partners and the buyout). The rest of the old 13-block HQ is one chip row until its building takes it.
  const [boardTab, setBoardTab] = useState<BoardroomSection>('strategy_board');
  const jump = (id: string) => { play('tap'); document.getElementById(id)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }); };
  const boardOpen = isUnlocked(c, 'strategy_board') || isUnlocked(c, 'directors');
  type Link = { id: string; name: string; target: NavTarget; feature?: FeatureId };
  const elsewhere: Link[] = [];
  for (const id of ['site_visit', 'case_files', 'briefing', 'board_meeting', 'treasury'] as const) { const t = byId[id]; if (t && !t.locked) elsewhere.push(t); }
  if (rows.gear) elsewhere.push({ id: 'gear', name: 'Blacksmith', target: rows.gear.target, feature: rows.gear.feature });
  return <div className="v4-screen v10-hq hq-desk ho-page">
    <header className="hq-head"><h2>Head Office</h2><small>Your rank, income, board and investors</small></header>
    {introAllows(c, 'hq_other_rows') && <nav className="ho-jump k-chiprow" aria-label="Head Office sections">
      {([['ho-rank', 'Rank'], ['ho-branches', 'Branch Offices'], ['ho-board', 'Boardroom'], ['ho-investors', 'Investors'], ...(ladderOn() ? [['ho-intel', 'Market Intel']] as const : [])] as const).map(([id, name]) =>
        <button key={id} type="button" className="k-chip ds-press" data-ho-jump={id} onClick={() => jump(id)}><span>{name}</span></button>)}
    </nav>}

    {introAllows(c, 'hq_rank') && <section id="ho-rank" data-section="rank" className="ho-sec" aria-labelledby="ho-rank-h">
      <h3 id="ho-rank-h" className="ho-h">Rank</h3>
      <RankCard company={c} onOpen={() => jump('ho-train')} />
      <div id="ho-train"><CareerSheet company={c} act={act} /></div>
      <Suspense fallback={null}><SideGauge company={c} /></Suspense>
    </section>}

    {/* E6 walkthrough (doc 74): during Dungeon 1 only the rank shows; the rest of Head Office is absent, not greyed */}
    {introAllows(c, 'hq_other_rows') && <>
    <section id="ho-branches" data-section="branches" className="ho-sec" aria-labelledby="ho-branches-h">
      <h3 id="ho-branches-h" className="ho-h">Branch Offices</h3>
      <BranchOfficesRoom company={c} act={act} />
    </section>

    <section id="ho-board" data-section="boardroom" className="ho-sec" aria-labelledby="ho-board-h">
      <div className="ho-h-row"><h3 id="ho-board-h" className="ho-h">Boardroom</h3>
        {boardOpen && <span className="ho-h-links">
          <button type="button" className="ho-link" data-hq="strategy_board" onClick={() => setBoardTab('strategy_board')}>Strategy Board</button>
          <button type="button" className="ho-link" data-hq="directors" onClick={() => setBoardTab('directors')}>Directors</button></span>}</div>
      {boardOpen ? <Boardroom company={c} act={act} section={boardTab} onSection={setBoardTab} /> : <LockChip what={lockText('strategy_board')} />}
    </section>

    <section id="ho-investors" data-section="investors" className="ho-sec" aria-labelledby="ho-investors-h">
      <h3 id="ho-investors-h" className="ho-h">Investors</h3>
      <PartnersCard company={c} estimate={partners} onOpen={() => jump('ho-buyout')} />
      {partners.unlocked && <div id="ho-buyout"><SilentPartners company={c} act={act} onNotice={m => announce(m, { kind: 'toast' })} onDone={() => {}} /></div>}
    </section>

    {ladderOn() && <section id="ho-intel" data-section="intel" className="ho-sec" aria-labelledby="ho-intel-h">
      <h3 id="ho-intel-h" className="ho-h">Market Intel</h3>
      <MarketIntel company={c} act={act} />
    </section>}

    <DivisionsHandoff company={c} onOpen={() => setEndless(true)} />

    {goBar ? <section className="hq-tray" aria-labelledby="hq-next-h" data-next-up data-tray-count={next.length}>
      <div className="hq-tray-head"><h2 id="hq-next-h">Next up</h2></div>
      {next.length ? <ul className="hq-tray-list">{next.map(s => <li key={s.id} data-next-row={s.id}>
        <span className="hq-tray-copy"><b>{s.title}</b>{s.sub && s.sub !== 'Free' ? <small>{s.sub}</small> : s.why ? <small>{s.why}</small> : null}</span>
        <button type="button" className={`ds-btn ds-press hq-tray-go ${s.tier === 'claim' ? 'ds-btn--buy' : 'ds-btn--secondary'}`} onClick={e => {
          commit(e.currentTarget, 'tap', 'light');
          if (s.id.startsWith('event:')) { openEvents('week', 'Go'); return; }
          runStep(s as NextStep, { act, go: t => onGo(t) });
        }}>Go</button></li>)}</ul>
        : <p className="hq-note" data-stop-cue="desk"><b>All caught up.</b> While you are away your branches fill up for {trayMin} min, then wait. A good place to stop.</p>}
    </section> : <>
    {/* the in-tray (GO bar off): branch takings are collected here */}
    <section ref={tray} className="hq-tray" aria-labelledby="hq-tray-h" data-tray-count={items.length}>
      <div className="hq-tray-head"><h2 id="hq-tray-h">In-tray</h2>
        {all > 1 && <button type="button" className="ds-btn ds-btn--buy ds-press hq-claim-all" data-claim-all onClick={e => claimEverything(e.currentTarget)}>Claim all · {all}</button>}</div>
      {items.length || filed.length ? <ul className="hq-tray-list">
        {items.map(it => <li key={it.id} data-tray-item={it.kind}>
          <span className="hq-tray-copy"><b>{it.label}</b><small>{it.detail}</small></span>
          <button type="button" className={`ds-btn ds-press hq-tray-go ${it.claim || it.run ? 'ds-btn--buy' : 'ds-btn--secondary'}`} onClick={e => claimOne(it, e.currentTarget)}>{it.verb}</button>
        </li>)}
        {filed.filter(f => !items.some(i => i.id === f.id)).map(f => <li key={`f:${f.id}`} className="hq-filed" aria-hidden="true"><span className="hq-tray-copy"><b>{f.label}</b></span><span className="hq-stamp">Claimed</span></li>)}
      </ul>
        : <p className="hq-note" data-stop-cue="desk"><b>All caught up.</b> While you are away your branches fill the in-tray for {trayMin} min, then wait. A good place to stop.</p>}
    </section></>}
    {after}

    {/* until their buildings take them (Tavern, Notice Board, Blacksmith, Dungeons): one row of chips, never stacked cards */}
    <nav className="ho-elsewhere" aria-labelledby="ho-else-h"><h3 id="ho-else-h" className="hq-section-sub">Elsewhere</h3>
      <div className="k-chiprow">
        {elsewhere.map(t => <button key={t.id} type="button" className="k-chip ds-press" data-hq={t.id} onClick={() => go(t.id === 'site_visit' ? { room: 'tavern' } : t.target, t.feature)}><span>{t.name}</span></button>)}
        {isUnlocked(c, 'remodel') && <button type="button" className="k-chip ds-press" data-hq="remodel" disabled={raidHere} onClick={() => { play('tap'); setRemodel(true); }}><span>Remodel D{front.n}</span></button>}
        <button type="button" className="k-chip ds-press" data-hq="everything" onClick={() => { play('tap'); onAtoZ(); }}><span>A to Z</span></button>
      </div>
    </nav>
    {endless && <DialogScope><Suspense fallback={null}><EndlessOverlay company={c} act={act} onClose={() => setEndless(false)} /></Suspense></DialogScope>}
    {remodel && <DialogScope><Suspense fallback={null}><FranchiseEditor company={c} act={act} n={front.n} onClose={() => setRemodel(false)} onGo={t => go(t)} /></Suspense></DialogScope>}
    </>}
  </div>;
}

/** Before the first offer the investors' arrival is named on the card; this is the dungeon (for tests and the guide). */
export const PARTNERS_OPEN_AT = BUYOUT.unlockDungeon;
