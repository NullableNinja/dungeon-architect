// The Crew roster, v1.0 S3 in the look of Tommy's mock-up (docs/proposals/redesign-v2/reference/tommy-chatgpt-crew.png):
// "Crew · 30 staff · 30 on duty · 0 idle" with Hire and the actions menu; one row of tools (Filter sheet, Power sort
// pop-over, Select); a three-column grid of big portrait cards; and a footer with the open desks and the one primary,
// the Staffing plan (which holds Staff every desk). Multi-select swaps the footer for the selection bar (Post to,
// Break room, Pin, Merge). A tap on a card opens the monster file (crew/MonsterFile). Every action is an existing
// engine call; nothing here changes a rule.
import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { autoEquip } from '../engine/equip';
import { abbreviate } from '../engine/format';
import { deskCount, monsterPower, promoteAndPlace, staffAll } from '../engine/staffing';
import { dungeonOf, stationedIn, unstation } from '../engine/dungeon';
import { themeText } from '../engine/content05';
import { dungeonName } from '../engine/data05';
import { openDeskCount, planStaffEveryDesk, staffEveryDesk } from '../engine/bulk';
import { ECON } from '../engine/econFlag';
import { isUnlocked } from '../engine/unlocks';
import { featureOn } from '../engine/features'; // redesign C
import { v05File } from './artFiles';
import { UiIcon } from './art';
import { Drawer } from './paper';
import { HandbookDrawer } from './help/Help';
import { useBack } from './nav';
import type { Act } from './act';
import { ShowMore, usePaged } from './ShowMore'; // v0.9.2 R-005: the first 60, then Show more
import { AutoMergeButton, StaffingPlan } from './StaffingPlan';
import { withReward } from './reward/store';
import { mergerMoment } from './reward/moments';
import { ROLE_NAMES } from './describe';
import { MonsterTile, Num } from './crew/MonsterTile';
import { FootBar, KitButton } from './kit';
import { BuildingExpand } from './kit/expand/BuildingExpand'; // K1 building levels (docs/92)
import { HiringBoard } from './TavernScreen';
import { HiringContractCard } from './RosterUi';
import { Preview, LockedChip } from './Unlocks';
import { dismissTemps, emptyDesks, hireTemps, tempCount } from '../engine/dungeon';
import { tempSalary, TEMPS } from '../engine/data05';
import { isEarned } from '../engine/unlocks';
import type { Tab as FileTab } from './crew/MonsterFile';
import { takeCrewRequest } from './town/requests';
import { MonsterFile, MergeLedger } from './crew/MonsterFile';
import { Chip, CrewIcon, Popover, useLongPress } from './crew/Popover';
import {
  filterLabel, isFiltered, layout, matches, mergeOfThree, nameOf, NO_FILTER, num, RARITY_LABEL, ROLES, rosterRows, SORTS, sortRows, type Filter, type MergeVerdict, type Row, type Sort,
} from './crew/model';
import './system/crew.css';
import './system/mixerC.css'; // redesign C Step 1, scoped to html[data-redesign-c]

/** The first open draws the cards a phone shows (12, plus a row of slack), then the rest one frame later (docs/47 §8). */
const FIRST = 15;

export function CrewScreen({ company, act, onNotice = () => {}, onHire, freeHire = false }: {
  company: CompanyState; act: Act; onNotice?: (message: string) => void;
  /** Opens the Tavern (Package B: hiring from Crew). */ onHire?: () => void; freeHire?: boolean;
}) {
  // S7's Town (the navigation case study, Phase 1): Careers opens on career-ready only, HR on the merger review (one-shot)
  const [filter, setFilter] = useState<Filter>(() => (takeCrewRequest('careers') ? { ...NO_FILTER, todo: 'career' } : NO_FILTER));
  const [sort, setSort] = useState<Sort>('power');
  const [selecting, setSelecting] = useState(false);
  const [sel, setSel] = useState<ReadonlySet<string>>(new Set());
  const [file, setFile] = useState<string | null>(null);
  const [fileTab, setFileTab] = useState<FileTab>('gear');
  const [mergersOpen, setMergersOpen] = useState(() => takeCrewRequest('merge')); // S7's HR place: the Mergers section, open
  const [toRecruit] = useState(() => takeCrewRequest('recruit')); // S7's hiring actions: land on the Recruit section
  useEffect(() => { if (!toRecruit) return; const id = requestAnimationFrame(() => jump('mx-recruit')); return () => cancelAnimationFrame(id); }, [toRecruit]);
  const [sheet, setSheet] = useState<'filter' | 'post' | 'merge' | 'fill' | 'help' | null>(null);
  const [pop, setPop] = useState<'sort' | 'actions' | null>(null);
  const sortBtn = useRef<HTMLButtonElement>(null), actionsBtn = useRef<HTMLButtonElement>(null);
  // v1.0 S3: the sticky footer's height, so a sticky tray on the page (Arrange's break room) sits just above it
  const roomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = roomRef.current, foot = root?.querySelector<HTMLElement>(':scope > .k-footbar');
    if (!root || !foot || typeof ResizeObserver === 'undefined') return;
    const set = () => root.style.setProperty('--mx-foot', `${foot.offsetHeight}px`);
    set(); const ro = new ResizeObserver(set); ro.observe(foot); return () => ro.disconnect();
  }, []);

  const power = useMemo(() => new Map(company.monsters.map(m => [m.uid, monsterPower(company, m)])), [company]); // once per company
  const rows = useMemo(() => rosterRows(company, power), [company, power]);
  const shown = useMemo(() => sortRows(rows.filter(r => matches(r, filter)), sort), [rows, filter, sort]);
  const [limit, more] = usePaged(`${JSON.stringify(filter)}:${sort}`);
  // docs/47 §8: in the browser the first frame draws one phone screen of tiles, the rest follow in a transition.
  const [warm, setWarm] = useState(() => !(typeof ResizeObserver === 'function' && typeof requestAnimationFrame === 'function'));
  useEffect(() => {
    if (warm) return;
    const id = requestAnimationFrame(() => startTransition(() => setWarm(true)));
    return () => cancelAnimationFrame(id);
  }, [warm]);
  const items = layout(shown, sort, warm ? limit : Math.min(limit, FIRST));

  const posted = rows.filter(r => r.post).length;
  const openDesks = useMemo(() => openDeskCount(company), [company]);
  const exitSelect = useCallback(() => { setSelecting(false); setSel(new Set()); }, []);
  useBack(selecting && !sheet && !file, exitSelect); // Back and Escape leave select mode
  const toggle = (uid: string) => setSel(s => { const n = new Set(s); if (n.has(uid)) n.delete(uid); else n.add(uid); return n; });
  const onTap = useCallback((uid: string) => { if (selecting) toggle(uid); else { setFileTab('gear'); setFile(uid); } }, [selecting]);
  const openCareer = useCallback((uid: string) => { setFileTab('career'); setFile(uid); }, []);
  const press = useLongPress(uid => { setSelecting(true); setSel(s => new Set(s).add(uid)); });
  const picked = rows.filter(r => sel.has(r.uid));

  // ---------------------------------------------------------------- the selection bar
  const fighting = (n: number) => company.raid?.dungeon === n && company.raid.stage === 'battle';
  const benchable = picked.filter(r => r.post && !fighting(r.post.n));
  const merge3: MergeVerdict | null = selecting && picked.length === 3 && isUnlocked(company, 'merging') ? mergeOfThree(company, picked.map(r => r.uid)) : null;
  const mergeWhy = !isUnlocked(company, 'merging') ? 'Mergers open later' : picked.length !== 3 ? 'A Merger takes 3 of the same type and rarity' : merge3 && 'reason' in merge3 ? merge3.reason : null;
  const bench = () => {
    act(c => benchable.reduce((x, r) => unstation(x, r.uid), c), 'tap');
    onNotice(`${benchable.length} sent to the break room.`); exitSelect();
  };
  const pinAll = () => {
    const on = !picked.every(r => r.pinned), uids = new Set(picked.map(r => r.uid));
    act(c => ({ ...c, monsters: c.monsters.map(m => (uids.has(m.uid) ? { ...m, keepLoadout: on } : m)) }), 'tap');
    onNotice(on ? `${uids.size} pinned: auto-equip and auto-merge leave them alone.` : `${uids.size} unpinned.`); exitSelect();
  };
  const postTo = (n: number) => {
    const uids = picked.map(r => r.uid);
    const d = dungeonOf(company, n), free = deskCount(d, company) - stationedIn(d).filter(u => company.monsters.some(m => m.uid === u) && !uids.includes(u)).length;
    act(c => staffAll(uids.reduce((x, u) => unstation(x, u), c), { uids, only: n }).company, 'tap');
    onNotice(`${Math.min(free, uids.length)} posted to ${dungeonName(d.n, themeText(d.theme).name)}${uids.length > free ? `; ${uids.length - free} stay in the break room (no desk)` : ''}.`);
    setSheet(null); exitSelect();
  };

  // ---------------------------------------------------------------- render
  const summary = <><b>{rows.length}</b> staff · <b>{posted}</b> on duty · <b>{rows.length - posted}</b> idle</>;
  const label = filterLabel(filter, shown.length);
  const sortLabel = SORTS.find(s => s.id === sort)!.label;
  const ready = rows.filter(r => r.todo === 'merge').length;
  const careerReady = rows.filter(r => r.todo === 'career').length;
  const postIdle = () => {
    if (company.raid?.stage === 'battle') { onNotice('After the fight: nobody moves mid-fight.'); return; }
    const res = staffAll(company);
    if (!res.moves.length) { onNotice(rows.length - posted ? 'Every desk is taken. Grow rooms or merge duplicates.' : 'Nobody idle.'); return; }
    act(c => staffAll(c).company, 'tap');
    onNotice(`Posted ${res.moves.length} monster${res.moves.length === 1 ? '' : 's'}: the strongest to the most important desks.`);
  };
  const quote = useStaffQuote(company);
  // Redesign C (docs/98 rule 2, one lit thing): the GO target owns the only red dot; the Mixer's own markers are quiet grey
  // dots, never numbers.
  const quiet = featureOn('redesignC') ? ' is-quiet' : '';
  return <div ref={roomRef} className="v4-screen v4-crew cr-room mx-room" data-crew data-mixer>
    <header className="cr-head">
      <div className="cr-id"><h2 className="cr-title">Monster Mixer</h2><p className="cr-sum">{summary}</p></div>
      {<button type="button" className="ds-btn ds-btn--secondary ds-press cr-hire" data-crew-hire onClick={() => jump('mx-recruit')} aria-label={`Hire${freeHire ? ', a free hire waiting' : ''}: the Recruit section`}>
        <UiIcon name="tavern" />Hire{freeHire && <span className={`ds-badge ds-badge--dot${quiet}`} aria-hidden="true" />}</button>}
      <button ref={actionsBtn} type="button" className="ds-btn ds-btn--icon ds-press cr-more" data-crew-actions aria-label="Crew actions" aria-haspopup="menu" aria-expanded={pop === 'actions'}
        onClick={() => setPop(p => (p === 'actions' ? null : 'actions'))}><CrewIcon name="menu" /></button>
    </header>
    {/* K1 building levels (docs/92): the shared Expand section at the top of the page; it renders nothing until I2
        registers H1's engine with buildingLevels on */}
    <BuildingExpand company={company} act={act} building="mixer" name="Monster Mixer" />
    {/* v1.0 S3 (the lead's merge UX: volume and turnover feed legendary-by-merge): every ready merger in one go, the
        rarest and strongest first, after the Mergers section's confirm that lists who leaves */}
    {isUnlocked(company, 'merging') && ready > 0 && <KitButton variant="secondary" wide data-merge-all sub={`${ready} ready · rarest first`}
      onClick={() => { setMergersOpen(true); requestAnimationFrame(() => jump('mx-mergers')); }}>Merge all ready</KitButton>}
    {/* the six-buildings plan: one scrolling page, its jobs as sections (in-page anchors, not navigation) */}
    <nav className="mx-jump" aria-label="Sections">
      {SECTIONS.map(([id, label]) => <button key={id} type="button" className="cr-chip ds-press" data-mx-jump={id} onClick={() => jump(`mx-${id}`)}>{label}{id === 'careers' && careerReady ? (quiet ? <><span className="ds-badge ds-badge--dot is-quiet" aria-hidden="true" /><span className="ds-sr">, {careerReady} ready</span></> : <span className="cr-count">{careerReady}</span>) : null}</button>)}
    </nav>
    <section id="mx-recruit" data-section="recruit" className="mx-sec" aria-labelledby="mx-recruit-h">
      <h3 className="mx-h" id="mx-recruit-h">Recruit</h3>
      <div className="tv-room mx-recruit"><HiringBoard company={company} act={act} heading="Candidates" onMergers={() => { setMergersOpen(true); requestAnimationFrame(() => jump('mx-mergers')); }} /></div>
      <TrialShifts company={company} act={act} onNotice={onNotice} />
      {isUnlocked(company, 'contracts') ? <Preview company={company} id="contracts"><HiringContractCard company={company} act={act} /></Preview> : <LockedChip company={company} ids={['contracts']} />}
    </section>
    <section id="mx-crew" data-section="crew" className="mx-sec" aria-labelledby="mx-crew-h">
    <h3 className="mx-h" id="mx-crew-h">Your crew</h3>
    <div className="cr-tools" role="toolbar" aria-label="Filter, sort and select">
      <button type="button" className="cr-mode ds-press cr-filter" data-crew-filter aria-haspopup="dialog" onClick={() => setSheet('filter')}>
        <CrewIcon name="filter" /><span className="cr-mode-val"><span className="ds-sr">Showing </span><b>{label}</b><span className="ds-sr">. Filter</span></span><CrewIcon name="down" /></button>
      <button ref={sortBtn} type="button" className="cr-mode ds-press" data-crew-sort aria-haspopup="menu" aria-expanded={pop === 'sort'} 
        onClick={() => setPop(p => (p === 'sort' ? null : 'sort'))}><span className="cr-mode-val"><span className="ds-sr">Sort by </span><b>{sortLabel}</b><span className="ds-sr">. Change</span></span><CrewIcon name="down" /></button>
      <button type="button" className="cr-chip cr-select ds-press" data-crew-select aria-pressed={selecting} onClick={() => (selecting ? exitSelect() : setSelecting(true))}>
        <CrewIcon name="check" />{selecting ? 'Done' : 'Select'}</button>
    </div>
    {filter.where === 'break' && <p className="cr-note">The <b>break room</b>: hired, not posted. They don’t fight, earn or gain supervisor XP there.</p>}
    <div className={`cr-grid v4-monster-list${selecting ? ' is-selecting' : ''}`} role="list" aria-label="Your monsters" {...press}>
      {items.map(it => it.kind === 'head'
        ? <div key={`h:${it.key}`} role="listitem" className="cr-group"><h3>{it.title} <small>{it.count}</small></h3></div>
        : <div key={it.row.uid} role="listitem" className="cr-cell"><MonsterTile row={it.row} selecting={selecting} selected={sel.has(it.row.uid)} onTap={onTap} /></div>)}
    </div>
    <ShowMore shown={Math.min(limit, shown.length)} total={shown.length} onMore={more} noun="monsters" />
    {!shown.length && <div className="cr-empty"><UiIcon name="crew" /><p>{rows.length ? 'No monster matches.' : 'Nobody on the payroll yet.'}</p>
      {isFiltered(filter) && <button type="button" className="ds-btn ds-btn--secondary ds-press" onClick={() => setFilter(NO_FILTER)}>Clear the filter</button>}</div>}
    </section>
    <section id="mx-staffing" data-section="staffing" className="mx-sec" aria-label="Staffing"><StaffingPlan company={company} act={act} variant="inline" /></section>
    <section id="mx-careers" data-section="careers" className="mx-sec" aria-labelledby="mx-careers-h">
      <h3 className="mx-h" id="mx-careers-h">Careers <small>{careerReady ? `${careerReady} ready to choose` : 'Lv 10 opens a career'}</small></h3>
      {!isUnlocked(company, 'careers') ? <p className="cr-note">Careers open later: a monster at Lv 10 picks a path, free.</p>
        : careerReady ? <div className="cr-grid" role="list" aria-label="Career-ready monsters">{rows.filter(r => r.todo === 'career').slice(0, 9).map(r => <div key={r.uid} role="listitem" className="cr-cell"><MonsterTile row={r} onTap={openCareer} /></div>)}</div>
        : <p className="cr-note">Nobody is waiting on a career. Each monster picks a path, free, at Lv 10.</p>}
      {careerReady > 9 && <button type="button" className="ds-btn ds-btn--secondary ds-press mx-more" onClick={() => { setFilter({ ...NO_FILTER, todo: 'career' }); jump('mx-crew'); }}>All {careerReady} in Your crew</button>}
    </section>
    {isUnlocked(company, 'merging') && <section id="mx-mergers" data-section="mergers" className="mx-sec" aria-label="Mergers">
      <AutoMergeButton company={company} act={act} onNotice={onNotice} inline order="best" open={mergersOpen} onClose={() => setMergersOpen(false)} onOpen={() => setMergersOpen(true)}
        closedLine={ready ? `${ready} three-of-a-kind ready · open to review` : 'No three of a kind yet'} />
    </section>}

    {selecting
      ? <div className="cr-selbar" role="toolbar" aria-label="Selected monsters" data-crew-selbar>
          <span className="cr-seln"><b>{picked.length}</b><small>selected</small></span>
          <SelAct img={v05File('ui', 'emblem-relocate')} label="Post to" why={picked.length ? null : 'Select monsters first'} onWhy={onNotice} onClick={() => setSheet('post')} />
          <SelAct img={v05File('ui', 'ui-leave')} label="Break room" why={benchable.length ? null : picked.length ? 'None of these can leave a desk now' : 'Select monsters first'} onWhy={onNotice} onClick={bench} />
          <SelAct img={v05File('ui', 'ui-lock')} label={picked.length && picked.every(r => r.pinned) ? 'Unpin' : 'Pin'} why={picked.length ? null : 'Select monsters first'} onWhy={onNotice} onClick={pinAll} />
          <SelAct img={v05File('company', 'objective_merge')} label="Merge" why={mergeWhy} onWhy={onNotice} onClick={() => setSheet('merge')} />
        </div>
      : <CrewFoot openDesks={openDesks} idle={rows.length - posted} onPost={postIdle} />}

    <Popover id="sort" open={pop === 'sort'} anchor={sortBtn} label="Sort by" radio options={SORTS.map(s => ({ id: s.id, label: s.label, line: s.line, checked: s.id === sort }))}
      onPick={id => setSort(id as Sort)} onClose={() => setPop(null)} />
    <Popover id="actions" open={pop === 'actions'} anchor={actionsBtn} label="Crew actions" width={296} onClose={() => setPop(null)}
      options={[
        { id: 'equip', label: company.raid ? 'Auto-equip paused during a raid' : 'Auto-equip best gear', line: 'Best gear on everyone, front line first', img: v05File('ui', 'ui-blacksmith'), disabled: !!company.raid },
        ...(isUnlocked(company, 'merging') ? [{ id: 'merge', label: ready ? `Review mergers (${ready} ready)` : 'Auto-merge', line: ready ? 'What you gain and lose, then one tap' : 'Nothing to merge: no three of a kind', img: v05File('company', 'objective_merge'), disabled: !ready }] : []),
        ...(quote ? [{ id: 'fill', label: quote.title, line: quote.line, img: v05File('ui', 'emblem-relocate'), disabled: quote.off }] : []),
        { id: 'auto', label: `Auto-equip after raids: ${company.prefs.autoEquip ? 'on' : 'off'}`, line: company.prefs.autoEquip ? 'Tap to turn it off' : 'Tap to turn it on', img: v05File('ui', 'ui-settings') },
        { id: 'help', label: 'How the Crew works', line: 'The Employee Handbook page', img: v05File('ui', 'ui-handbook') },
      ]}
      onPick={id => {
        if (id === 'equip') { let n = 0; try { n = autoEquip(company).changes.length; } catch { /* paused */ } act(c => autoEquip(c).company, 'level'); onNotice(n ? `Auto-equip: ${n} upgrade${n === 1 ? '' : 's'} issued.` : 'Everyone already has their best gear.'); }
        if (id === 'merge') { setMergersOpen(true); requestAnimationFrame(() => jump('mx-mergers')); }
        if (id === 'fill') setSheet('fill');
        if (id === 'help') setSheet('help');
        if (id === 'auto') { const on = !company.prefs.autoEquip; act(c => ({ ...c, prefs: { ...c.prefs, autoEquip: on } })); onNotice(`Auto-equip after each raid: ${on ? 'on' : 'off'}.`); }
      }} />
    <FilterSheet open={sheet === 'filter'} rows={rows} filter={filter} company={company} onApply={f => { setFilter(f); setSheet(null); }} onClose={() => setSheet(null)} />
    <Drawer open={sheet === 'post'} onClose={() => setSheet(null)} title={`Post ${picked.length} to`}>
      <p className="cr-caption">The strongest go to the boss rooms first. Nobody leaves a dungeon mid-fight.</p>
      {[...company.dungeons].reverse().map(d => {
        const real = stationedIn(d).filter(u => company.monsters.some(m => m.uid === u));
        const total = deskCount(d, company), here = real.filter(u => !sel.has(u)).length, free = Math.max(0, total - here), fit = Math.min(free, picked.length);
        const why = fighting(d.n) ? 'Fight on' : !free ? 'Full' : null;
        return <button key={d.n} type="button" className="cr-dest ds-press" data-post-to={d.n} aria-disabled={why ? true : undefined} onClick={() => (why ? onNotice(why === 'Full' ? `${dungeonName(d.n, themeText(d.theme).name)}: every desk is taken.` : 'That dungeon is fighting a raid.') : postTo(d.n))}>
          <span><b>D{d.n} {dungeonName(d.n, themeText(d.theme).name)}</b><small>{real.length} of {total} desks{d.cleared ? (d.manager ? ' · cleared, supervised' : ' · cleared') : ' · the frontier'}</small></span>
          <span className="cr-fit">{why ?? `Post ${fit}`}</span><span className="cr-meter" aria-hidden="true"><i style={{ ['--v' as string]: total ? real.length / total : 0 }} /></span>
        </button>;
      })}
    </Drawer>
    <Drawer open={sheet === 'merge' && !!merge3 && 'plan' in merge3} onClose={() => setSheet(null)} title="Merger">
      {merge3 && 'plan' in merge3 && <>
        <MergeLedger company={company} plan={merge3.plan} rows={rows} />
        <button type="button" className="ds-btn ds-btn--primary ds-btn--wide ds-press" data-merge-three disabled={company.gold < merge3.plan.preview.fee} onClick={() => {
          const { keep, donors, includePinned } = merge3.plan;
          act(withReward(c => promoteAndPlace(c, keep.uid, donors.map(d => d.uid), { includePinned }), (b, a) => mergerMoment(b, a, keep.uid)), 'rankup');
          setSheet(null); exitSelect();
        }}><span className="cr-btn-stack"><span>Merge · {abbreviate(merge3.plan.preview.fee)} gold</span><small>{company.gold < merge3.plan.preview.fee ? `Need ${abbreviate(merge3.plan.preview.fee - company.gold)} more gold` : `${donors(merge3)} leave`}</small></span></button>
      </>}
    </Drawer>
    {quote && <StaffBill company={company} act={act} quote={quote} open={sheet === 'fill' && !quote.off} onClose={() => setSheet(null)} onNotice={onNotice} />}
    <Drawer open={!!file && company.monsters.some(m => m.uid === file)} onClose={() => setFile(null)} title="Personnel file" wide>
      {file && company.monsters.some(m => m.uid === file) && <MonsterFile key={`${file}:${fileTab}`} initialTab={fileTab} company={company} act={act} uid={file} order={shown.map(r => r.uid)} power={power} rows={rows} onGo={setFile} onNotice={onNotice} />}
    </Drawer>
    <HandbookDrawer open={sheet === 'help'} onClose={() => setSheet(null)} initial="crew" company={company} />
  </div>;
}
const donors = (v: MergeVerdict) => ('plan' in v ? v.plan.donors.map(nameOf).join(' and ') : '');

/** One action of the selection bar: disabled-with-reason (still focusable; a tap says why). */
function SelAct({ img, label, why, onWhy, onClick }: { img?: string; label: string; why: string | null; onWhy: (m: string) => void; onClick: () => void }) {
  return <button type="button" className="ds-press" aria-disabled={why ? true : undefined} data-sel-act={label.toLowerCase().replace(' ', '-')} onClick={() => (why ? onWhy(why) : onClick())}>
    {img ? <img src={img} alt="" /> : null}{label}</button>;
}

/**
 * The mock-up's footer, in its own words (the lead's ruling, 17:10): "276 open desks" and the one primary, the
 * Staffing plan, which holds every fill (Staff every desk, post the idle, rebalance, Arrange posts, temps). Staff
 * every desk with its bill first is also in the Crew actions menu. K1's FootBar and KitButton. Redesign C (docs/98
 * rule 1): GO is the only filled red, and GO already offers "Post N idle", so this steps down to secondary.
 */
function CrewFoot({ openDesks, idle, onPost }: { openDesks: number; idle: number; onPost: () => void }) {
  const n = Math.min(idle, openDesks);
  return <FootBar count={<span data-open-desks={openDesks}><Num v={openDesks} /></span>} label={`open desk${openDesks === 1 ? '' : 's'}`}>
    <KitButton variant={featureOn('redesignC') ? 'secondary' : 'primary'} data-crew-post sub={n ? 'The strongest to the most important desks' : idle ? 'No open desk for them' : 'Nobody idle'} aria-disabled={!n || undefined} onClick={onPost}>
      {n ? `Post ${n} idle` : 'Post idle'}</KitButton>
  </FootBar>;
}

/** The six-buildings plan: today's Temp Agency, as the Recruit section's trial shifts (desk cover at 70%, a salary a raid). */
function TrialShifts({ company, act, onNotice }: { company: CompanyState; act: Act; onNotice: (m: string) => void }) {
  if (!isEarned(company, 'temp_agency')) return null;
  const rows = [...company.dungeons].reverse().map(d => ({ d, empty: emptyDesks(d, company), temps: tempCount(d, company) })).filter(r => r.empty || r.temps).slice(0, 4);
  if (!rows.length) return null;
  const run = (f: (c: CompanyState) => CompanyState, line: string) => { act(f, 'tap'); onNotice(line); };
  return <div className="mx-trials" data-section="trials" data-trial-shifts>
    <h4 className="mx-h4">Trial shifts <small>cover crew at {Math.round(TEMPS.strength * 100)}% for a salary each raid; a real hire takes their desk</small></h4>
    {rows.map(({ d, empty, temps }) => {
      const raiding = company.raid?.dungeon === d.n;
      return <div key={d.n} className="mx-trial" data-trial={d.n}>
        <span><b>D{d.n} {dungeonName(d.n, themeText(d.theme).name)}</b><small>{empty ? `${empty} empty desk${empty === 1 ? '' : 's'}` : 'every desk covered'}{temps ? ` · ${temps} on trial` : ''} · {abbreviate(tempSalary(d.n))} gold each a raid{raiding ? ' · raid on' : ''}</small></span>
        {empty > 0 && <button type="button" className="ds-btn ds-btn--secondary ds-press" disabled={raiding} onClick={() => run(c => hireTemps(c, d.n, true), `Trial shifts in D${d.n}'s boss rooms.`)}>Boss rooms</button>}
        {temps > 0 && <button type="button" className="ds-btn ds-btn--ghost ds-press" disabled={raiding} onClick={() => run(c => dismissTemps(c, d.n), `Trial shifts in D${d.n} sent home.`)}>Send home</button>}
      </div>;
    })}
  </div>;
}
const SECTIONS: readonly (readonly [string, string])[] = [['recruit', 'Recruit'], ['crew', 'Your crew'], ['staffing', 'Staffing'], ['careers', 'Careers'], ['mergers', 'Mergers']];
const jump = (id: string) => { const el = document.getElementById(id); if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

type Quote = { plan: ReturnType<typeof planStaffEveryDesk>; title: string; line: string; reason: string | null; off: boolean };
/**
 * Staff every desk (post the idle, hire the rest with back-office hiring), now in the Crew actions menu: the quote
 * prices every hire it would make, so it is worked out a frame after Crew paints (at once without rAF). Null while
 * counting and when back-office hiring is off.
 */
function useStaffQuote(company: CompanyState): Quote | null {
  const now = !(typeof requestAnimationFrame === 'function');
  const [late, setLate] = useState<{ for: CompanyState; plan: ReturnType<typeof planStaffEveryDesk> } | null>(null);
  useEffect(() => {
    if (now || !ECON.liteR6) return;
    const id = requestAnimationFrame(() => startTransition(() => setLate({ for: company, plan: planStaffEveryDesk(company) })));
    return () => cancelAnimationFrame(id);
  }, [company, now]);
  if (!ECON.liteR6) return null;
  const plan = now ? planStaffEveryDesk(company) : late?.plan ?? null;
  if (!plan) return null;
  const stale = !now && late?.for !== company;
  const { posted, hires } = plan;
  const short = hires.target > hires.n;
  const reason = company.raid?.stage === 'battle' ? 'After the fight' : !posted && !hires.n ? (hires.openDesks ? (hires.target ? 'Not enough gold for a hire' : 'Nothing to do') : 'Every desk is staffed') : null;
  const title = !hires.openDesks ? 'Every desk is staffed' : hires.n && hires.gold ? `Staff every desk · ${abbreviate(hires.gold)} gold` : 'Staff every desk';
  // v0.31 hotfix 004: with every desk filled the title already says so; the second line says why, not the same words again.
  const sub = reason === title ? 'Nobody idle with a desk to go to' : reason ?? ([posted ? `post ${abbreviate(posted)} idle` : '', hires.n ? `hire ${abbreviate(hires.n)}${short ? ` of ${abbreviate(hires.target)}` : ''}` : '', hires.n && hires.gold ? `${abbreviate(hires.gold)} gold` : ''].filter(Boolean).join(' · ') || `${abbreviate(hires.openDesks)} open desk${hires.openDesks === 1 ? '' : 's'}`);
  return { plan, title, line: sub.charAt(0).toUpperCase() + sub.slice(1), reason, off: stale || !!reason };
}

/** Prototype 02: the bill first (who is posted, who is hired, the gold, the desks), then one tap. */
function StaffBill({ company, act, quote, open, onClose, onNotice }: { company: CompanyState; act: Act; quote: Quote; open: boolean; onClose: () => void; onNotice: (m: string) => void }) {
  const { posted, hires } = quote.plan;
  const short = hires.target > hires.n;
  const filled = desksTotal(company) - hires.openDesks, after = filled + posted + hires.n;
  const commit = () => {
    act(c => staffEveryDesk(c).company, 'coin');
    onNotice(`Staffed: ${posted} posted, ${hires.n} hired${hires.gold ? ` for ${abbreviate(hires.gold)} gold` : ''}.${short ? ` ${abbreviate(hires.target - hires.n)} desks still open: not enough gold.` : ''}`);
    onClose();
  };
  return <Drawer open={open} onClose={onClose} title="Staff every desk">
    <dl className="fl-ledger" data-staff-ledger>
      <div><dt>Post from the break room</dt><dd>{posted}</dd></div>
      <div><dt>Hire{hires.vouchers ? ` (${hires.vouchers} with free-hire vouchers)` : ''}</dt><dd>{abbreviate(hires.n)}{short ? ` of ${abbreviate(hires.target)}` : ''}</dd></div>
      <div><dt>Gold</dt><dd><UiIcon name="gold" />{abbreviate(hires.gold)}</dd></div>
      <div className="is-gain"><dt>Desks filled</dt><dd>{num(filled)} → {num(after)}</dd></div>
      {short && <div className="is-loss"><dt>Still open: not enough gold</dt><dd>{abbreviate(hires.target - hires.n)}</dd></div>}
    </dl>
    <p className="cr-caption">The strongest go to the boss rooms first, the frontier first. New hires take the most important desks left.</p>
    <div className="cr-sheet-foot cr-sheet-foot--one"><button type="button" className="ds-btn ds-btn--primary ds-btn--wide ds-press" data-staff-confirm onClick={commit}>
      {[posted ? `Post ${posted}` : '', hires.n ? `hire ${hires.n}` : ''].filter(Boolean).join(' and ').replace(/^h/, 'H')}{hires.gold ? ` · ${abbreviate(hires.gold)} gold` : ''}</button></div>
  </Drawer>;
}
const desksTotal = (c: CompanyState) => c.dungeons.reduce((t, d) => t + deskCount(d, c), 0);

/** Prototype 02's filter sheet: where, role, rarity, something to do. "Show N" applies it; "Clear all" resets it. */
function FilterSheet({ open, rows, filter, company, onApply, onClose }: { open: boolean; rows: readonly Row[]; filter: Filter; company: CompanyState; onApply: (f: Filter) => void; onClose: () => void }) {
  const [f, setF] = useState(filter);
  useEffect(() => { if (open) setF(filter); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const count = (p: (r: Row) => boolean) => rows.filter(p).length;
  const n = rows.filter(r => matches(r, f)).length;
  const dungeons = [...new Set(rows.flatMap(r => (r.post ? [r.post.n] : [])))].sort((a, b) => b - a);
  const rarities = (Object.keys(RARITY_LABEL) as (keyof typeof RARITY_LABEL)[]).filter(k => rows.some(r => r.rarity === k));
  const todo = count(r => !!r.todo);
  return <Drawer open={open} onClose={onClose} title="Filter the crew">
    <div className="cr-fsec" role="group" aria-labelledby="cr-f-where"><span className="ds-cap-label" id="cr-f-where">Where</span><div className="cr-chips">
      <Chip on={f.where === 'all'} onClick={() => setF({ ...f, where: 'all' })} count={rows.length}>Everyone</Chip>
      <Chip on={f.where === 'duty'} onClick={() => setF({ ...f, where: 'duty' })} count={count(r => !!r.post)}>On duty</Chip>
      <Chip on={f.where === 'break'} onClick={() => setF({ ...f, where: 'break' })} count={count(r => !r.post)}>Break room</Chip>
      {dungeons.map(d => { const name = rows.find(r => r.post?.n === d)!.post!.dungeon.replace(/^The /, ''); return <Chip key={d} on={f.where === `d${d}`} onClick={() => setF({ ...f, where: `d${d}` })} count={count(r => r.post?.n === d)}>D{d} {name}</Chip>; })}
    </div></div>
    <div className="cr-fsec" role="group" aria-labelledby="cr-f-role"><span className="ds-cap-label" id="cr-f-role">Role</span><div className="cr-chips">
      {ROLES.filter(r => rows.some(x => x.role === r)).map(r => <Chip key={r} on={f.role === r} onClick={() => setF({ ...f, role: f.role === r ? null : r })} count={count(x => x.role === r)}>{ROLE_NAMES[r]}s</Chip>)}
    </div></div>
    {rarities.length > 1 && <div className="cr-fsec" role="group" aria-labelledby="cr-f-rar"><span className="ds-cap-label" id="cr-f-rar">Rarity</span><div className="cr-chips">
      {rarities.map(k => <Chip key={k} on={f.rarity === k} onClick={() => setF({ ...f, rarity: f.rarity === k ? null : k })} count={count(r => r.rarity === k)}><span className="cr-rdot" data-r={k} aria-hidden="true" />{RARITY_LABEL[k]}</Chip>)}
    </div></div>}
    {(isUnlocked(company, 'merging') || isUnlocked(company, 'careers')) && <div className="cr-fsec" role="group" aria-labelledby="cr-f-todo"><span className="ds-cap-label" id="cr-f-todo">Something to do</span><div className="cr-chips">
      <Chip on={f.todo === true} onClick={() => setF({ ...f, todo: f.todo === true ? false : true })} count={todo}>{isUnlocked(company, 'merging') && isUnlocked(company, 'careers') ? 'Merger or career ready' : isUnlocked(company, 'merging') ? 'Merger ready' : 'Career ready'}</Chip>
      {isUnlocked(company, 'merging') && isUnlocked(company, 'careers') && <Chip on={f.todo === 'career'} onClick={() => setF({ ...f, todo: f.todo === 'career' ? false : 'career' })} count={count(r => r.todo === 'career')}>Career ready</Chip>}
    </div></div>}
    <div className="cr-sheet-foot">
      <button type="button" className="ds-btn ds-btn--ghost ds-press" data-filter-clear onClick={() => setF(NO_FILTER)}>Clear all</button>
      <button type="button" className="ds-btn ds-btn--primary ds-press" data-filter-apply onClick={() => onApply(f)}>Show {n}</button>
    </div>
  </Drawer>;
}
