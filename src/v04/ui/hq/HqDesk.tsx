// Company HQ as the calm desk (Package D §10, prototype 08, with Package C §6, prototype 04): the Career card, a search
// that replaces Everything A to Z, one in-tray of every free claim (each with its own claim, plus Claim all), nine
// tiles with one number each, and a short row for the places that live in the bar, the Town and the Menu. Every HQ
// destination stays reachable by its `data-hq` id. Red means free and lives in the in-tray only (D1 rule 5: every red dot in
// one place), so tiles and chips carry neutral counts. Clock out is gone: an empty in-tray says when it is a good place to
// stop. Presentation only; every claim is the engine's own action.
import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import { PAGE_IDS } from '../../engine/album';
import { activeDirective, envelopesHeld, letterAwaiting } from '../../engine/boardMeeting';
import { DEFAULT_WINDOW, levelAllPlan, totalTakings } from '../../engine/branches';
import { EMPIRE_RULES } from '../../engine/branchRules';
import { rankTitle } from '../../engine/content';
import { claimedCount } from '../../engine/daily';
import { MAX_RANK } from '../../engine/data';
import { OFFLINE, reviewRaids } from '../../engine/data05';
import { abbreviate } from '../../engine/format';
import { careerView } from '../../engine/promotion';
import { BRANCHES, NODES_PER_BRANCH, talentsOwned } from '../../engine/talents';
import { isUnlocked, type FeatureId } from '../../engine/unlocks';
import type { Act } from '../act';
import { RankBadge, UiIcon, type UiIconName } from '../art';
import { requestBranchOffices } from '../empire/BranchOffices';
import { claimMoment } from '../reward/moments';
import { withReward } from '../reward/store';
import { EVERYTHING, type HqGroup, type HqRow, type NavTarget } from '../rooms';
import { reviewProgress } from '../shell/Hud';
import { play } from '../sound';
import { collect } from '../system/collect';
import { commit } from '../system/feel';
import { Icon } from '../system/primitives';
import { claimable, claimAll, inTray, type TrayItem } from './inTray';
import './hq.css';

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

/** The places that live elsewhere (the bar, the Town, the Menu), still one tap from HQ. */
const ELSEWHERE = ['dungeons', 'crew', 'hire', 'gear', 'forge', 'handbook', 'settings'] as const;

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

export function HqDesk({ company: c, act, now, today, groups, onGo, onAtoZ, after }: { company: CompanyState; act: Act; now: number; today: string; groups: HqGroup[];
  onGo: (t: NavTarget, feature?: FeatureId) => void; onAtoZ: () => void; /** the New departments tray */ after?: ReactNode }) {
  const rows = useMemo(() => Object.fromEntries(groups.flatMap(g => g.rows).map(r => [r.id, r])), [groups]);
  const items = useMemo(() => inTray(c, now, today), [c, now, today]);
  const tiles = useMemo(() => deskTiles(c, rows, now), [c, rows, now]);
  const [query, setQuery] = useState('');
  const hits = useMemo(() => searchHq(query, Object.values(rows), c), [query, rows, c]);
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
  const review = reviewProgress(c);
  const reviewText = c.rank >= MAX_RANK ? 'The top of the ladder' : `Review: ${Math.min(c.counters.raidsWon, reviewRaids(c.rank))} of ${reviewRaids(c.rank)} raids won`;
  const trayMin = Math.round((EMPIRE_RULES.branches ? EMPIRE_RULES.trayHours : OFFLINE.fullHours) * 60);
  const go = (t: NavTarget, feature?: FeatureId, branches?: boolean) => { play('tap'); onGo(t, feature); if (branches) requestBranchOffices(); };
  return <div className="v4-screen v10-hq hq-desk">
    <button type="button" className="hq-career ds-press" data-hq="company" onClick={() => go(rows.company!.target, undefined)}>
      <span className="ds-ring hq-ring" style={{ ['--v' as string]: review }} aria-hidden="true"><RankBadge rank={c.rank} /></span>
      <span className="hq-career-copy"><b>{rankTitle(c.rank)}</b>
        <span className="hq-track" data-career-track aria-hidden="true">{Array.from({ length: MAX_RANK }, (_, i) => <i key={i} className={i < c.rank ? 'on' : undefined} data-now={i === c.rank - 1 || undefined} />)}</span>
        <small>{trackText(c)}</small><span className="ds-sr">{reviewText}</span></span>
      <Icon name="next" />
    </button>

    <div className="hq-search" role="search">
      <label className="hq-search-field"><span className="ds-sr">Search HQ</span>
        <input type="search" value={query} placeholder="Find a department" autoComplete="off" enterKeyHint="search" onChange={e => setQuery(e.target.value)} /></label>
      <button type="button" className="hq-atoz ds-press" data-hq="everything" onClick={() => { play('tap'); onAtoZ(); }}>A to Z</button>
    </div>
    {query.trim() && <ul className="hq-hits" aria-label="Search results">{hits.length
      ? hits.map(h => <li key={h.key}><button type="button" className="hq-hit ds-press" onClick={() => { setQuery(''); go(h.target, h.feature); }}><b>{h.name}</b><small>{h.where}</small><Icon name="next" /></button></li>)
      : <li className="hq-hit-none">Nothing by that name. Try A to Z.</li>}</ul>}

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
    </section>
    {after}

    <ul className="hq-tiles" aria-label="Departments">{tiles.map(t => <li key={t.id}>{t.locked
      ? <div className="hq-tile is-locked" data-hq={t.id} data-locked={t.feature}><UiIcon name="lock" /><b>{t.name}</b><small>{t.locked}</small></div>
      : <button type="button" className="hq-tile ds-press" data-hq={t.id} onClick={() => go(t.target, t.feature, t.branches)}>
          <UiIcon name={t.icon} /><b>{t.name}</b><span className="hq-tile-n">{t.value}</span><small>{t.note ?? t.caption}</small></button>}</li>)}</ul>

    <nav className="hq-elsewhere" aria-label="Also from HQ">{ELSEWHERE.map(id => { const r = rows[id]; if (!r) return null;
      return r.locked ? <span key={id} className="hq-chip is-locked" data-hq={id} data-locked={r.feature}><UiIcon name="lock" />{r.name}</span>
        : <button key={id} type="button" className="hq-chip ds-press" data-hq={id} onClick={() => go(r.target, r.feature)}><UiIcon name={r.icon} />{r.name}</button>; })}</nav>
  </div>;
}
