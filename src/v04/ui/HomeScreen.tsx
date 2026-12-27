import { Fragment, startTransition, Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { supervisorRuleText } from '../engine/branches'; // Package C C-13 copy fix
import { themeText } from '../engine/content05';
import { dungeonName, managerCost, managerLevelCost, managerMult } from '../engine/data05';
import { claimIncome, dungeonOf, hireManager, levelUpManager, pendingIncome, raidsToClear, stationedIn, trainingCapOf } from '../engine/dungeon';
import { StaffingPlan } from './StaffingPlan';
import { addXp } from '../engine/actions';
import { abbreviate } from '../engine/format';
import { generateRaidParty } from '../engine/heroes';
import { isNemesisSlot, nemesisIdentity } from '../engine/nemesis'; // v1.0 docs/50
import { startRaid } from '../engine/raid';
import { UiIcon } from './art';
import type { Act } from './act';
import { withReward } from './reward/store'; // v0.8 WP-06
import { claimMoment } from './reward/moments'; // v0.8 WP-06
import { BoardStage } from './board/BoardStage'; // v0.12: Diorama or Classic (Settings › Board)
import { boardNoteLines, dismissBoardNote } from '../engine/reshape'; // v0.12
import { ManageDrawer, type ManageTarget } from './ManageDrawer';
import { Drawer } from './paper';
import { TempAgency } from './TempAgency';
import { GoalsStrip, type HomeLink } from './AwayGoals'; // v0.8 WP-05 / WP-11
import { tourWantsDesk, useDeskFold } from './polish/desk'; // v1.0 polish (R-063)
import { useTour } from './guide/Spotlight';
import { paperEmblemUrl } from './art05';
import { useBoardStaff } from './dungeons/BoardStaff'; // Package A 03/04: staffing on the board
import { takeRemodelRequest, takeTempAgencyRequest, tempAgencyRequested, useRemodelRequest } from './town/requests'; // Tommy: the Town's Remodel row; the case study's Temp Agency
import { introAllows } from '../engine/intro/progress'; // E6: one banner at a time
import { readyForNext, type ReadyForNext } from '../engine/progression'; // E1b: Ready for Dungeon N
import { ECON_V2 } from '../engine/econV2';
import { NextCard } from './kit'; // E1b: the Ready card
import { BestFix, needsFix } from './raid/BestFix'; // S2: Risky leads with the one best fix
import { previewRaid } from './defend'; // the frontier's threat read, for the best fix
import { collectAll, awaySummary } from '../engine/away'; // v0.8 WP-05
import { DivisionSwitcher } from './Divisions';
import { MarketIntelChip } from './siteVisit/Liaison';
import { activeDivision, divisionsUnlocked } from '../engine/divisions';
import { DirectorChair } from './Directors';
import { Explainer, OrientationOffer, ScreenExplainer } from './help/Help';
import { explainerDue } from './help/seen';
import { play } from './sound';
import { relocateSource, relocateTeam } from '../engine/staffing'; // v0.8 WP-10
import { isInterim } from '../engine/firstSession'; // v0.8 WP-03
import { InterimOffice } from './InterimSupervisor'; // v0.8 WP-03
import { FEATURE_UNLOCKS, isEarned, isUnlocked } from '../engine/unlocks'; // v0.8 rollout; v0.9.2 R-051 isEarned
import { LockedChip } from './Unlocks';
import { DialogScope } from './focus';
import { FranchiseEditor } from './lazyScreens'; // v0.9 WP-12 Remodel (v1.0 W8: its own chunk, loaded when opened)
import { permitsLeft, synergiesOf } from '../engine/franchise'; // v0.9 WP-12
import { needMore, nextDungeonReason } from '../engine/whyNot'; // v1.0 W4 R-018
import { WhyNot } from './guide/Cues';
import { DungeonsStrip } from './results/DungeonsStrip'; // Package A
import { RankTrack } from './results/Stars'; // Package A 05: in the board-first header
import { ProjectsChip } from './results/Projects'; // Package A 07: floats on the board
import { EndlessCard } from './endless/EndlessCard'; // E2: the Endless Dungeon's entry (doc 71 §0)
const EndlessOverlay = lazy(() => import('./endless/EndlessScreen').then(m => ({ default: m.EndlessOverlay }))); // E2: its own chunk

/** Every department the rollout opens over time, for Home's one "coming up" chip. */
const TIERED = FEATURE_UNLOCKS.filter(f => f.rule.kind !== 'always').map(f => f.id);

function useNow(ms = 5000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), ms); return () => window.clearInterval(t); }, [ms]);
  return now;
}
type OfficeTab = 'staff' | 'supervisor' | 'goals';
const dname = (c: CompanyState, n: number) => { const d = dungeonOf(c, n); return dungeonName(d.n, themeText(d.theme).name); };

/**
 * Home (design §12–14): the current dungeon IS the home screen. Tap rooms, traps, corridors or boss rooms to staff or
 * upgrade them; switch dungeons with the arrows; one big horned OPEN FOR RAIDS button in the middle.
 */
export function HomeScreen({ company, act, focus, onFocus }: { company: CompanyState; act: Act; focus?: number; onFocus?: (n: number) => void }) {
  const frontier = company.dungeons.filter(x => !x.cleared).at(-1) ?? company.dungeons.at(-1)!;
  const [n, setN] = useState(focus ?? frontier.n);
  useEffect(() => { if (focus) setN(focus); }, [focus]);
  const d = dungeonOf(company, company.dungeons.some(x => x.n === n) ? n : frontier.n);
  const [manage, setManage] = useState<ManageTarget | null>(null);
  const [portfolio, setPortfolio] = useState(false);
  // E1b (doc 70 §3.6.6): "Ready for Dungeon N" on the next dungeon's row in the portfolio, under economy v2 only. The
  // read runs scratch raids, so it is taken one render behind (a frame after the list paints) and only while it is open.
  const [readyRead, setReadyRead] = useState<{ for: CompanyState; r: ReadyForNext } | null>(null);
  useEffect(() => {
    if (!portfolio || !ECON_V2.enabled || readyRead?.for === company) return;
    const id = requestAnimationFrame(() => startTransition(() => { try { setReadyRead({ for: company, r: readyForNext(company) }); } catch { /* no read */ } }));
    return () => cancelAnimationFrame(id);
  }, [portfolio, company]); // eslint-disable-line react-hooks/exhaustive-deps
  const readyNext = ECON_V2.enabled && readyRead?.r.ready && readyRead.r.next !== null ? readyRead.r : null;
  // S2 / Tommy ("Risky with no next step"): on the frontier's row, the one best fix while its next raid reads Risky or
  // worse. The threat read runs battle previews, so it is taken like the Ready read: a frame behind, only while the list
  // is open. One loud button per screen: Ready wins.
  const [threatRead_, setThreatRead] = useState<{ for: CompanyState; threat: string | null } | null>(null);
  useEffect(() => {
    if (!portfolio || threatRead_?.for === company) return;
    const id = requestAnimationFrame(() => startTransition(() => { try { setThreatRead({ for: company, threat: previewRaid(company, frontier.n)?.threat ?? null }); } catch { /* no read */ } }));
    return () => cancelAnimationFrame(id);
  }, [portfolio, company]); // eslint-disable-line react-hooks/exhaustive-deps
  const fixHere = !readyNext && threatRead_?.for === company && needsFix(threatRead_.threat) && !company.raid ? frontier.n : null;
  const [office, setOffice] = useState(false);
  const [remodel, setRemodel] = useState(() => takeRemodelRequest() && isUnlocked(company, 'remodel')); // v0.9 WP-12; the Town's Remodel row opens it on arrival
  useRemodelRequest(useCallback(() => { if (isUnlocked(company, 'remodel') && company.raid?.dungeon !== d.n) setRemodel(true); }, [company, d.n]));
  const [endless, setEndless] = useState(false); // E2: the Endless Dungeon, opened from the portfolio's last card
  const now = useNow();
  const total = raidsToClear(company, d.n); // v1.0 readiness #9: one raid on a re-clear
  const raidNo = d.cleared ? total : Math.min(total, d.raidsWon + 1);
  // v1.0 docs/50: the Nemesis's slot names the Nemesis (as Defend and the raid do).
  const next = useMemo(() => (d.cleared ? null : isNemesisSlot(d.n, raidNo, total, false, activeDivision(company) === 'hq') ? { name: nemesisIdentity(company.seed).name } : generateRaidParty(`${company.seed}:d${d.n}`, d.n, raidNo, total).info), [company.seed, d.n, d.cleared, raidNo, total, company.division]); // eslint-disable-line react-hooks/exhaustive-deps
  const staff = stationedIn(d).length;
  const income = pendingIncome(company, d, now);
  const index = company.dungeons.findIndex(x => x.n === d.n);
  const hasDirectors = (company.directors ?? []).length > 0 && isUnlocked(company, 'directors'); // v0.8 WP-11; rollout: the chair shows once the Board opens
  const isFrontier = d.n === frontier.n; // v0.10: Defend's target
  const desk = useDeskFold(); // v1.0 polish (R-063)
  // The lead (Tommy's v0.33 shot: the board at the bottom ~20% under seven stacked blocks): the Dungeons room is board-first
  // on every real screen, whatever its height. The fold used to apply only up to 900 px tall, so taller phones got the old
  // stack. The stack now renders only where matchMedia is missing (jsdom unit tests written against it).
  const boardFirst = desk.fold || (typeof window !== 'undefined' && typeof window.matchMedia === 'function');
  // Package A prototype 03 (board first, change 20261225-claude-dungeons-first-001): on a phone the board is the screen;
  // the cards fold into the Office sheet and staffing happens on the board (the Break room tray).
  const [officeOpen, setOfficeOpen] = useState(() => tempAgencyRequested()); // the Town's Temp Agency opens the Office (Staff tab), where the Temp Agency chip opens itself
  const [officeTab, setOfficeTab] = useState<OfficeTab>('staff');
  // A Temp Agency request the chip never took (no empty post here: it renders nothing) must not fire on a later visit.
  useEffect(() => { const t = window.setTimeout(() => { takeTempAgencyRequest(); }, 1500); return () => window.clearTimeout(t); }, []);
  const [staffing, setStaffing] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const run = useTour();
  const tourTarget = run?.tour.steps[run.index]?.target;
  const touring = boardFirst && tourWantsDesk(tourTarget) && !/data-remodel-open/.test(tourTarget ?? '');
  const tourTab: OfficeTab = /data-goal|vg-next-open|data-next-steps/.test(tourTarget ?? '') ? 'goals' : 'staff';
  useEffect(() => { if (touring) { setOfficeTab(tourTab); setOfficeOpen(true); } }, [touring, tourTab]);
  const raidHere = company.raid?.dungeon === d.n;
  const crew = useBoardStaff({ company, act, d, open: boardFirst && staffing && !raidHere });
  const openSupervisor = () => { if (boardFirst) { setOfficeTab('supervisor'); setOfficeOpen(true); } else setOffice(true); };
  const go = (delta: number) => { const t = company.dungeons[index + delta]; if (t) { play('tap'); setN(t.n); onFocus?.(t.n); } };
  /* v0.8 WP-11: with Directors on the board, the chair takes the "Next party" chip's place (the PLAY button names the party). */
  const chips = <div className={`v6-home-chips${hasDirectors ? ' v7-home-row' : ''}`}>
        {hasDirectors ? <DirectorChair company={company} act={act} n={d.n} /> : next && <div className="v6-chip"><span className="v6-label">Next party</span>{next.name}</div>}
        <MarketIntelChip company={company} n={d.n} raidNo={raidNo} total={total} cleared={d.cleared} />{/* docs/58 §9.3: Competitor Analysis's Market Intelligence (information only) */}
        <button type="button" className="v6-chip" onClick={openSupervisor}><span className="v6-label">{isInterim(d) ? 'Interim Supervisor · 25%' /* v0.8 WP-03 */ : d.manager ? `Supervisor Lv ${d.manager.level}` : d.cleared ? 'Hire a supervisor' : 'Supervisor'}</span>
          {d.manager ? <>Collect <UiIcon name="gold" />{abbreviate(income.gold)} <UiIcon name="soul" />{abbreviate(income.souls)}{income.items > 0 ? ` · ${income.items} gear` : ''}</> : d.cleared ? <>From <UiIcon name="gold" />{abbreviate(managerCost(d.n))}</> : 'Clear the dungeon to hire'}</button>
      </div>;
  const departments = <div className="v7-home-row">{isUnlocked(company, 'temp_agency') && <TempAgency company={company} act={act} n={d.n} />}<StaffingPlan company={company} act={act} />
      {isUnlocked(company, 'remodel') && <button type="button" className="v72-staff-chip v9-remodel-chip" data-remodel-open disabled={company.raid?.dungeon === d.n} onClick={() => { play('tap'); setRemodel(true); }}>
        <span className="v6-label">Remodel</span><b>{company.raid?.dungeon === d.n ? 'Locked during the raid' : `${permitsLeft(d)} permits · ${synergiesOf(d).length} synerg${synergiesOf(d).length === 1 ? 'y' : 'ies'}`}</b></button>}{/* v0.9 WP-12 */}
    </div>; /* v0.7.2 Staffing plan: always open (staffing is core) */
  const comingUp = <LockedChip company={company} ids={TIERED} className="v8u-home" />; /* v0.8 rollout: one quiet "coming up" line */
  /* v0.8 WP-11: the Now / Today / Long goals strip replaces the Briefing card (Today opens the Briefing). */
  const onHome = (link: HomeLink) => {
      const at = 'n' in link ? link.n : 'office' in link ? link.office : link.dungeon;
      setN(at); onFocus?.(at);
      if ('tile' in link) setManage({ tile: link.tile }); else if ('gate' in link) setManage({ gate: link.gate }); else if ('office' in link) openSupervisor();
    };
  const supervisorBody = <>
      {isInterim(d) && <InterimOffice company={company} act={act} d={d} income={income} now={now} />}{/* v0.8 WP-03 */}
      {!d.cleared && !isInterim(d) && <p className="v4-muted">Clear this dungeon ({d.raidsWon}/{total} raids) to hire a supervisor who runs it while you're away: gold, souls and a trickle of gems every hour.</p>}
      {d.cleared && !d.manager && <>
        <p>Hire <b>{themeText(d.theme).managerName}</b>, {themeText(d.theme).managerTitle}. “{themeText(d.theme).managerLine}”</p>
        <button type="button" className="v4-primary" disabled={company.gold < managerCost(d.n)} onClick={() => act(c => hireManager(c, d.n, Date.now()), 'coin')}>Hire · <UiIcon name="gold" />{abbreviate(managerCost(d.n))}<WhyNot reason={needMore(company.gold, managerCost(d.n), 'gold')} /></button>
      </>}
      {d.manager && !isInterim(d) && <>
        <p><b>{themeText(d.theme).managerName}</b> · Lv {d.manager.level} supervisor · income ×{managerMult(d.manager.level, d.n).toFixed(2)}</p>
        <button type="button" className="v4-primary" disabled={income.gold <= 0 && income.souls <= 0 && d.lastClaim <= now} onClick={() => act(withReward(c => claimIncome(c, d.n, Date.now(), addXp), (b, a) => claimMoment(b, a, { kind: 'collect', key: `collect:${b.seed}:${d.n}:${dungeonOf(a, d.n).claims ?? 0}`, title: `${themeText(d.theme).managerName} collected`, subtitle: dname(a, d.n) })), 'coin')}>{/* v0.8 WP-06 */}
          Collect <UiIcon name="gold" />{abbreviate(income.gold)} <UiIcon name="soul" />{abbreviate(income.souls)}{income.items > 0 ? ` · ${income.items} gear` : ''}</button>
        <button type="button" className="v4-buy" disabled={company.gold < managerLevelCost(d.n, d.manager.level)} onClick={() => act(c => levelUpManager(claimIncome(c, d.n, Date.now(), addXp), d.n), 'level')}>
          Level up to Lv {d.manager.level + 1} (×{managerMult(d.manager.level + 1, d.n).toFixed(2)}) · <UiIcon name="gold" />{abbreviate(managerLevelCost(d.n, d.manager.level))}<WhyNot reason={needMore(company.gold, managerLevelCost(d.n, d.manager.level), 'gold')} /></button>
        <p className="v4-muted" data-training-cap>Trains crew up to Lv {trainingCapOf(company, d.n)}. Monsters at that level learn nothing more here: post them deeper to keep growing.</p>
        <p className="v4-muted">{supervisorRuleText(d.n)} Earnings bank for up to {company.rank >= 4 ? 12 : 8} hours.</p>{/* Package C C-13: 15% past Dungeon 4 */}
      </>}
  </>;
  const portfolioDrawer = <>
    {endless && <DialogScope><Suspense fallback={null}><EndlessOverlay company={company} act={act} onClose={() => setEndless(false)} /></Suspense></DialogScope>}
    <Drawer open={portfolio} onClose={() => setPortfolio(false)} title="Dungeon portfolio">
      {/* v0.8 WP-05: Collect all from the portfolio */}
      {(() => { const all = awaySummary(company, now); return all.dungeons.length > 0 && <button type="button" className="v4-primary" disabled={all.gold + all.souls + all.items + all.gems <= 0} onClick={() => act(c => collectAll(c, Date.now()), 'coin')}>Collect all · <UiIcon name="gold" />{abbreviate(all.gold)} <UiIcon name="soul" />{abbreviate(all.souls)}{all.items > 0 ? ` · ${all.items} gear` : ''}</button>; })()}
      {[...company.dungeons].reverse().map(x => {
        const inc = pendingIncome(company, x, now);
        const pick = () => { setN(x.n); onFocus?.(x.n); setPortfolio(false); };
        return <Fragment key={x.n}>{readyNext?.next === x.n && <div className="v6-portfolio-ready" data-ready-next={x.n}><NextCard ready kicker="Ready" title={readyNext.text} go="Go" onGo={pick} /></div>}
        {fixHere === x.n && <div className="v6-portfolio-fix" data-best-fix-row={x.n}><BestFix company={company} act={act} n={x.n} /></div>}
        <button type="button" className={`v6-portfolio-row ${x.n === d.n ? 'on' : ''}`} onClick={pick}>
          <span className="v5-dungeon-num">#{x.n}</span>
          <span><b>{dname(company, x.n)}</b><small>{x.cleared ? `Cleared · ${x.manager ? `supervisor Lv ${x.manager.level}` : 'no supervisor'}` : `${x.raidsWon}/${raidsToClear(company, x.n)} raids`} · {stationedIn(x).length} on staff</small></span>
          {x.manager && inc.gold > 0 && <small className="v6-portfolio-income"><UiIcon name="gold" />{abbreviate(inc.gold)}</small>}
        </button></Fragment>;
      })}
      <EndlessCard company={company} onOpen={() => { setPortfolio(false); setEndless(true); }} />{/* E2: after the dungeon list */}
    </Drawer>
  </>;
  const name = dname(company, d.n);
  // E6 / the lead (Q1, 20 h save): one banner at a time on the Dungeons room, the NOW card first, then the board note,
  // then the orientation offer. The NOW card shows whenever the goals strip does (not while staffing, not while the
  // walkthrough hides it). Edit and Office are controls, not banners.
  const nowShown = !crew.open && introAllows(company, 'goals_strip');
  const banner: 'now' | 'boardNote' | 'orientation' = nowShown ? 'now' : company.boardNote ? 'boardNote' : 'orientation';
  if (boardFirst) {
    // ---------- Package A prototype 03: board first (change 20261225-claude-dungeons-first-001) ----------
    const remodelFab = isUnlocked(company, 'remodel') && <button type="button" className="df-fab" data-remodel-open disabled={raidHere} aria-label={raidHere ? 'Remodel: locked during the raid' : `Remodel ${name}`}
      onClick={() => { play('tap'); setRemodel(true); }}>{paperEmblemUrl('remodel') ? <img src={paperEmblemUrl('remodel')} alt="" aria-hidden="true" /> : <UiIcon name="floor" />}<span>Remodel</span></button>; // Q1 Remodel item 7: one name, as the screen it opens
    const officeFab = (dot: boolean) => <button type="button" className="df-fab" data-office-open aria-haspopup="dialog" aria-label={`Office: staff, supervisor and goals${dot ? ' (something to claim)' : ''}`}
      onClick={() => { play('tap'); setOfficeOpen(true); }}><UiIcon name="company" /><span>Office</span>{dot && <i className="v8-goal-dot" aria-hidden="true" />}</button>;
    const relocateFrom = relocateSource(company, d.n);
    const tabs: { id: OfficeTab; label: string }[] = [{ id: 'staff', label: 'Staff' }, { id: 'supervisor', label: 'Supervisor' }, { id: 'goals', label: 'Goals' }];
    const carrying = !!crew.carry;
    return <div className="v6-home df-home" data-fold data-board-first ref={crew.rootRef} data-staffing={crew.open || undefined} data-carrying={carrying || undefined}>
      <Explainer id="managers" company={company} act={act} when={explainerDue(company, 'managers')} />
      <ScreenExplainer screen="home" company={company} act={act} />
      <header className="df-head" aria-label="Dungeon">
        <button type="button" className="df-step" aria-label="Previous dungeon" disabled={index <= 0} onClick={() => go(-1)}>‹</button>
        <button type="button" className="df-name" onClick={() => setPortfolio(true)} aria-label={`${name}. Dungeon ${d.n}, ${d.cleared ? 'cleared' : `raid ${raidNo} of ${total}`}. All dungeons`}>
          <h2 className="v10-home-name">{name}</h2>
        </button>
        <button type="button" className="df-step" aria-label={index >= company.dungeons.length - 1 ? `Next dungeon. ${nextDungeonReason(d)}` : 'Next dungeon'} title={index >= company.dungeons.length - 1 ? nextDungeonReason(d) : undefined} disabled={index >= company.dungeons.length - 1} onClick={() => go(1)}>›</button>
        {/* The header's second line: D and the raid count around Package A 05's rank track (theirs; HQ dungeons only). */}
        <div className="df-line" data-stars-slot={d.n}><span>D{d.n}</span>
          {activeDivision(company) === 'hq' ? <RankTrack company={company} act={act} n={d.n} /> : <span>{stationedIn(d).length} on staff</span>}
          <span>{d.cleared ? `Cleared · ${d.raidsWon}` : `Raid ${raidNo} of ${total}`}</span></div>
      </header>
      <div className="v6-home-plan df-board">
        <BoardStage company={company} d={d} follow={false} scrollTail={24} {...crew.board}
          onTile={crew.onTile(raidHere ? undefined : setManage)} onBossRoom={crew.onBossRoom(raidHere ? undefined : g => setManage({ gate: g }))} />
        <div className="df-float df-tl">
          {!raidHere && <button type="button" className="df-pill" data-break-room-open aria-pressed={crew.open} onClick={() => { play('tap'); setStaffing(o => !o); }}
>
            <UiIcon name="crew" /><span>{crew.open ? 'Done' : `Break room · ${crew.idle.length}`}</span><span className="a11y-sr">{crew.open ? ': close the break room' : ` idle, ${crew.openDesks} open desk${crew.openDesks === 1 ? '' : 's'} here. Staff on the board`}</span>{!crew.open && crew.idle.length > 0 && crew.openDesks > 0 && <i className="v8-goal-dot" aria-hidden="true" />}</button>}
        </div>
        {/* top right: Package A 07's Special Projects chip (theirs; the board only places it) */}
        {activeDivision(company) === 'hq' && !crew.open && <div className="df-float df-tr"><ProjectsChip company={company} act={act} /></div>}
        <div className="df-float df-bl">
          {!crew.open && banner === 'orientation' && <OrientationOffer company={company} act={act} compact />}{/* the one-time offer, folded onto the board */}
          {company.boardNote && !crew.open && banner === 'boardNote' && <span className="df-note" role="status" data-board-note>{/* v0.12 (docs/53 §7.1 decision 3): the note, folded to a pill on the board */}
            <button type="button" className="df-pill" onClick={() => setNoteOpen(true)}>Floor plans renovated<small>Read</small></button>
            <button type="button" className="df-pill df-pill-go" onClick={() => act(dismissBoardNote)} aria-label="OK: dismiss the floor plans note">OK</button></span>}
          {crew.undo && <button type="button" className="df-pill" data-staff-undo onClick={crew.undoLast} aria-label={`Undo: ${crew.undo.label}`}>Undo<small>{crew.undo.label}</small></button>}
          {!crew.open && relocateFrom !== null && <button type="button" className="v4-primary v8-relocate df-relocate" data-relocate={relocateFrom} onClick={() => act(c => relocateTeam(c, relocateFrom, d.n, Date.now()), 'level')}>
            Relocate team from {dname(company, relocateFrom)}<small>Strongest to the Heart first{isEarned(company, 'temp_agency') ? ' · temps cover the old desks' : ''}</small></button>}
          {!crew.open && !isFrontier && crew.carry === null && stationedIn(d).length > 0 && !company.raid && <button type="button" className="df-pill df-replay" onClick={() => act(c => startRaid(c, d.n), 'card')} aria-label={`Replay raid: ${name}`}>Replay raid</button>}
        </div>
        {carrying && <p className="df-carry" role="status">Carrying {crew.carry!.name}: {crew.carry!.via === 'tap' ? 'tap' : 'drop on'} a post{crew.carry!.from ? ', or the break room to bench them' : ''}</p>}
        {raidHere && <p className="df-carry">Raid on: manage rooms between rolls</p>}
      </div>
      {crew.open ? crew.tray : <GoalsStrip company={company} act={act} onHome={onHome}
        desk={{ open: false, onToggle: () => setOfficeOpen(true), before: null, after: null, dot: !!d.manager && (income.gold > 0 || income.souls > 0) && awaySummary(company, now).meaningful,
          row: dot => <span className="df-tools">{remodelFab}{officeFab(dot)}</span> }} />}
      {crew.layers}
      <Drawer open={officeOpen} onClose={() => setOfficeOpen(false)} title={`Office · ${name}`}>
        <div className="df-tabs" role="tablist" aria-label="Office">
          {tabs.map(t => <button key={t.id} type="button" role="tab" id={`df-tab-${t.id}`} aria-selected={officeTab === t.id} aria-controls="df-office-panel" onClick={() => setOfficeTab(t.id)}>{t.label}</button>)}
        </div>
        <div className="df-office" role="tabpanel" id="df-office-panel" aria-labelledby={`df-tab-${officeTab}`}>
          {officeTab === 'staff' && <>
            {!raidHere && <button type="button" className="ds-btn ds-btn--secondary ds-btn--wide" data-office-staff onClick={() => { setOfficeOpen(false); setStaffing(true); }}>Staff on the board<small>{crew.idle.length} idle · {crew.openDesks} open desk{crew.openDesks === 1 ? '' : 's'} here</small></button>}
            {departments}{chips}
            {divisionsUnlocked(company) && <DivisionSwitcher company={company} act={act} />}
            {comingUp}
          </>}
          {officeTab === 'supervisor' && supervisorBody}
          {officeTab === 'goals' && <GoalsStrip company={company} act={act} onHome={link => { setOfficeOpen(false); onHome(link); }} />}
        </div>
      </Drawer>
      {company.boardNote && <Drawer open={noteOpen} onClose={() => setNoteOpen(false)} title="Floor plans renovated">
        <p>Every dungeon past the first now has its own board shape. The Basement keeps its original ring.</p>
        <ul>{boardNoteLines(company.boardNote).map(line => <li key={line}>{line}</li>)}</ul>
        <button type="button" className="v4-secondary" onClick={() => { setNoteOpen(false); act(dismissBoardNote); }}>OK</button>
      </Drawer>}
      <ManageDrawer company={company} act={act} n={d.n} target={manage} onClose={() => setManage(null)} />
      {remodel && <DialogScope><Suspense fallback={null}><FranchiseEditor company={company} act={act} n={d.n} onClose={() => setRemodel(false)} /></Suspense></DialogScope>}
      {portfolioDrawer}
    </div>;
  }
  return <div className="v6-home">
    {banner === 'orientation' && <OrientationOffer company={company} act={act} />}
    {divisionsUnlocked(company) && <DivisionSwitcher company={company} act={act} />}
    <Explainer id="managers" company={company} act={act} when={explainerDue(company, 'managers')} />
    <ScreenExplainer screen="home" company={company} act={act} />
    <header className="v6-home-head">
      <div><span className="v6-label">Dungeon {d.n} · {d.cleared ? `Cleared · ${d.raidsWon} raids repelled` : `Raid ${raidNo} of ${total}`}</span><h2 className="v10-home-name">{dname(company, d.n)}</h2>{/* v0.10: the room header holds the page's h1 */}<small className="v9-sub">a subsidiary of the Infernal Board</small></div>
      {/* v0.9 theme: the horned wax seal (theme-library art); decoration only */}<span className="v9-seal" aria-hidden="true" />
      <div className="v6-home-nav">
        <button type="button" className="v4-secondary" aria-label="Previous dungeon" disabled={index <= 0} onClick={() => go(-1)}>‹</button>
        <button type="button" className="v4-secondary" aria-label={index >= company.dungeons.length - 1 ? `Next dungeon. ${nextDungeonReason(d)}` : 'Next dungeon'} title={index >= company.dungeons.length - 1 ? nextDungeonReason(d) : undefined} disabled={index >= company.dungeons.length - 1} onClick={() => go(1)}>›</button>
        <button type="button" className="v4-secondary" onClick={() => setPortfolio(true)}>All</button>
      </div>
    </header>
    <DungeonsStrip company={company} act={act} n={d.n} />{/* Package A 05/07: the rank track and the Projects chip */}
    {chips}<GoalsStrip company={company} act={act} onHome={onHome} />{departments}{comingUp}
    {company.boardNote && banner === 'boardNote' && <section className="v12-board-note" role="status" aria-label="Floor plans renovated" data-board-note>{/* v0.12 (docs/53 §7.1 decision 3) */}
      <b>Floor plans renovated</b>
      <span>Every dungeon past the first now has its own board shape. The Basement keeps its original ring.</span>
      <ul>{boardNoteLines(company.boardNote).map(line => <li key={line}>{line}</li>)}</ul>
      <button type="button" className="v4-secondary" onClick={() => act(dismissBoardNote)}>OK</button>
    </section>}
    <div className="v6-home-plan">
      <BoardStage company={company} d={d} follow={false} scrollTail={isFrontier || !staff || !!company.raid ? 24 : 96} onTile={company.raid?.dungeon === d.n ? undefined : setManage} onBossRoom={company.raid?.dungeon === d.n ? undefined : g => setManage({ gate: g })} />
      {(() => { const from = relocateSource(company, d.n); return from !== null && <button type="button" className="v4-primary v8-relocate" data-relocate={from} onClick={() => act(c => relocateTeam(c, from, d.n, Date.now()), 'level')}>
        Relocate team from {dname(company, from)}<small>Strongest to the Heart first{isEarned(company, 'temp_agency') ? ' · temps cover the old desks' : ''}</small>{/* v0.8 review I-1 */}</button>; })()}
      <p className="v6-plan-hint">{company.raid?.dungeon === d.n ? 'Raid on: manage rooms between rolls' : 'Tap a room, trap or boss room to staff or upgrade it'}</p>
      {/* v0.10 navigation (docs/42): the red Defend button in the bar opens raids at the frontier from every screen, so
          the board keeps its whole height here. A cleared dungeon you are looking at keeps its own Replay button. */}
      {!isFrontier && staff > 0 && !company.raid && <button type="button" className="v6-play v10-replay" onClick={() => act(c => startRaid(c, d.n), 'card')}>
        <b>Replay raid</b><small>{dname(company, d.n)} · {next ? next.name : 'random party at top difficulty'}</small>
      </button>}
    </div>
    <ManageDrawer company={company} act={act} n={d.n} target={manage} onClose={() => setManage(null)} />
    {remodel && <DialogScope><Suspense fallback={null}><FranchiseEditor company={company} act={act} n={d.n} onClose={() => setRemodel(false)} /></Suspense></DialogScope>}{/* v1.0 W5 R-033: focus */}{/* v0.9 WP-12 */}
    <Drawer open={office} onClose={() => setOffice(false)} title={`${dname(company, d.n)} · Supervisor`}>{supervisorBody}</Drawer>
    {portfolioDrawer}
  </div>;
}
