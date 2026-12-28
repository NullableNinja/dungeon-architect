/**
 * Package A 06 (docs/proposals/pkg-A §06): the one-screen Quarterly Statement.
 *
 * One paper sheet that fits a phone: the stamp and headline, three numbers that count up (gold, souls, gear), a progress
 * block (ten pips toward the clear), Next up with the game's own forecast, and on a loss "Why" with exactly one fix.
 * The ledger, cameos, the loot pour and the calls move into a Details sheet; Get stronger opens as a sheet. Under
 * Auto-continue the Next raid button fills like a bar (the same 4 s countdown as before) with a Stop chip on it.
 *
 * It keeps every behaviour of the v1.0 statement it replaces (moved from DungeonsScreen.tsx): the LossPause card, the
 * StopCue (Clock out), Staff the new dungeon, Stop, the paused banners and the announce() lines.
 * No rule changes: every number here is read from the outcome and the company.
 */
import { useOddsVersion } from '../useOddsVersion'; // H1 h1-020: read the advice again once its odds are in
import '../raid/statementFix.css';
import { ECON_V2 } from '../../engine/econV2';
import { AUTO_LOCKED_LINE, autoAllowed } from '../../engine/autoplay'; // Tommy: auto only after a clear
import { readyForNext } from '../../engine/progression';
import { NextCard } from '../kit';
import { bestFix } from '../raid/BestFix'; // S2 / R2: the fix is the primary (Q1-001)
import { uxNextTask } from '../ux2/nowSteps'; // H1: one ranking (K1 Phase 3.3)
import { localDateKey } from '../../engine/daily';
import { strengthNote } from '../../engine/strengthNote';
import { Suspense, lazy, startTransition, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { featureOn } from '../../engine/features';
import { navigateTo } from '../help/runStep';
/** E9 leapfrog (preview): the Market Research clearance line, its own chunk. */
const ClearanceLine = lazy(() => import('../system/ClearanceLine'));
// S5, redesign C step 1 (docs/98), behind `redesignC`: the new parts in their own chunk, fetched with this one when the switch is on.
// The spend read (its pure reads, redesignC.ts) comes with that chunk too: the live game never loads it.
let partsC: typeof import('./StatementC') | null = null;
const loadC = () => import('./StatementC').then(m => (partsC = m));
if (featureOn('redesignC')) void loadC().catch(() => {});
const RouteStripC = lazy(() => loadC().then(m => ({ default: m.RouteStrip })));
const FiledLineC = lazy(() => loadC().then(m => ({ default: m.FiledLine })));
const LossFixC = lazy(() => loadC().then(m => ({ default: m.LossFix })));
const ReplayCardC = lazy(() => loadC().then(m => ({ default: m.ReplayCard })));
const SpendPrimaryC = lazy(() => loadC().then(m => ({ default: m.SpendPrimary })));
const RefillDesksButton = lazy(() => import('../crew/RefillDesks').then(m => ({ default: m.RefillDesksButton }))); // S3, behind `flatHires`
import type { CompanyState } from '../../engine/company';
import { themeText } from '../../engine/content05';
import { dungeonName } from '../../engine/data05';
import { dungeonOf, layoutOf, raidsToClear, stationedIn, type DungeonState } from '../../engine/dungeon';
import { stageNextBoard, worldOf } from '../board/BoardStage';
import { abbreviate } from '../../engine/format';
import { dismissOutcome, startRaid, type RaidOutcome } from '../../engine/raid';
import { EXIT_INTERVIEW } from '../../engine/data07';
import { autoContinuePrep } from '../../engine/staffing';
import { isUnlocked } from '../../engine/unlocks';
import { directorName } from '../../engine/directors';
import { directorLine } from '../../engine/text07';
import { nextForecast, type NextForecast } from '../../engine/forecast';
import { GearIcon, UiIcon } from '../art';
import { CharacterSprite } from '../art05';
import type { Act } from '../act';
import type { Autopilot } from '../RaidView';
import { Drawer, Ledger, Stamp, useAnyDrawerOpen } from '../paper';
import { Coach } from '../help/Coach';
import { StaffCameo } from '../StaffCameo';
import { GetStronger, strongerRows } from '../Threat08';
import { LootCeremony } from '../LootCeremony';
import { GrandOpening, SoClose, StatementStinger, YourCalls, outcomeKey } from '../juice/StatementJuice';
import { NemesisStatement, directiveRow } from '../special/Special';
import { FirstLossPointer, HandPlayInvite } from '../guide/Cues';
import { AUTO_LOSS_PAUSE, LossPause, lossPauseRead } from '../ux2/LossPause';
import { armTapShield } from '../shell/tapShield'; // REX29-03
import { GO_RAID_IDS, usePagePrimary } from '../shell/GoBar'; // K1: one red primary per screen
import { StopCue, stopReason } from '../ux2/StopCue';
import { Term } from '../help/Help';
import { markSeen } from '../help/seen';
import { announce } from '../a11y/announce';
import { prefersReducedMotion } from '../juice/motion';
import { RankSheet, ReviewCeremony, StarBar, StarRow } from './Stars'; // Package A 05
import { PettyCash } from './PettyCash'; // Petty Cash
import { settlePettyCash } from '../../engine/pettyCash';
import { reviewThresholds, reviewsDue } from '../../engine/stars';
import { activeDivision } from '../../engine/divisions';
import './results.css';

const nameOf = (d: DungeonState) => dungeonName(d.n, themeText(d.theme).name);

// The loss counter and the Auto-continue limits live in ./lossStreak (so this file can be a lazy chunk); re-exported here.
import { AUTO_LOSS_LIMIT, AUTO_NEXT_SECONDS, noteOutcome } from './lossStreak';
export { AUTO_LOSS_LIMIT, AUTO_NEXT_SECONDS, noteOutcome };
export { WinBanner } from '../system/WinBanner'; // S5: the raid-won banner rides in this chunk (fetched as a raid starts)

/** Extension points for later Package A pieces (stars, the Petty Cash envelope) without another seam in this file. */
export interface StatementSlots {
  /** Replaces the win/loss line under the headline (05: the star row). */
  stars?: ReactNode;
  /** Under the progress pips (05: the star bar). */
  progress?: ReactNode;
  /** Above Next up (the Petty Cash envelope). */
  bonus?: ReactNode;
  /** The second link on a win (05: Case files). */
  winLink?: ReactNode;
  /** Runs on the company before the next raid starts or the statement is dismissed (the envelope opens by itself). */
  settle?: (c: CompanyState) => CompanyState;
}

export interface StatementProps {
  company: CompanyState; act: Act; openStations: (n: number) => void; autopilot: Autopilot; onAutopilot: (a: Autopilot) => void;
  onClockOut?: () => void; shiftStart?: number | null; slots?: StatementSlots;
}

/** The statement (the Dungeons room while `company.lastOutcome` is set). */
export function Outcome({ company, act, openStations, autopilot, onAutopilot, onClockOut, shiftStart = null, slots = {} }: StatementProps) {
  const o = company.lastOutcome!;
  const d = dungeonOf(company, o.dungeon);
  // Q3 perf budget (20 h, 4× CPU): "Back to the dungeon" mounts the board, and a save that opens on the statement has
  // never laid this dungeon's board out (worldOf, about 60 ms throttled). Lay it out on idle while the page is read.
  useEffect(() => {
    const warm = () => { try { worldOf(layoutOf(d)); } catch { /* the board lays itself out on mount */ } };
    const idle = typeof window.requestIdleCallback === 'function'; // Safari has none
    const id = idle ? window.requestIdleCallback(warm, { timeout: 1500 }) : window.setTimeout(warm, 300);
    return () => { if (idle) window.cancelIdleCallback(id); else window.clearTimeout(id); };
  }, [d.tiles.length, d.chords, d.shape]); // eslint-disable-line react-hooks/exhaustive-deps
  const nextN = o.newDungeon ?? o.dungeon;
  const settle = slots.settle ?? settlePettyCash; // an unopened envelope opens by itself (never lost)
  // v0.8 WP-09: under Auto-continue the next raid starts after the free-hire and fill-the-desks step, so judge "staffed" after it.
  const nextStaffed = stationedIn(dungeonOf(autopilot === 'continue' ? autoContinuePrep(company, nextN) : company, nextN)).length > 0;
  // The lead (Tommy's Basement clear, H1 h1-045): the statement never suggests moving crew out of a staffed, supervised
  // branch; v0.8 WP-10's "Relocate team" is retired here (moving crew by hand stays, in the stations).
  const counted = noteOutcome(o.won, `${o.dungeon}:${o.raidNo ?? ''}:${company.counters.raids}`);
  const streak = o.won ? 0 : company.lossStreak ?? counted; // v0.9.2 R-071: the saved streak (survives a reload)
  const tooManyLosses = streak >= AUTO_LOSS_LIMIT;
  const leftByHand = !!o.abandoned; // Tommy's bug (v0.9): a raid left by hand is a stop signal
  const drawerOpen = useAnyDrawerOpen();
  const [clocked, setClocked] = useState(false);
  const [sheet, setSheet] = useState<null | 'details' | 'stronger' | 'rank'>(null);
  // Package A 05: a review this raid reached opens by itself when you play by hand (it waits under Auto-continue).
  const st = o.stars;
  const reachedNow = !!st && reviewThresholds(o.dungeon).some(t => st.before < t && st.after >= t);
  const [review, setReview] = useState<false | 'auto' | 'tap'>(false);
  const C = featureOn('redesignC'); // S5: redesign C step 1 (a review filed in the Statement waits for a tap: Rule 3)
  useEffect(() => { if (!C && reachedNow && autopilot === 'off' && reviewsDue(company, o.dungeon) > 0) setReview('auto'); }, [o]); // eslint-disable-line react-hooks/exhaustive-deps
  const hq = activeDivision(company) === 'hq';
  const stop = useMemo(() => stopReason(company, o, shiftStart, Date.now(), outcomeKey(company, o)), [o, shiftStart]); // eslint-disable-line react-hooks/exhaustive-deps
  const clockOut = onClockOut ? () => { setClocked(true); onClockOut(); } : undefined;
  // Q1-001 / Q1-005 (lead rule): a diagnosed, affordable fix is the red primary and Next raid steps back; Auto-continue
  // waits on it. One fix per statement: once taken (or the player starts the next raid) Next raid is the primary again.
  const [fixed, setFixed] = useState(false);
  useEffect(() => { setFixed(false); }, [o]);
  const [revealed, setRevealed] = useState(false); // R2: the short reveal (the takings count up, the stamp lands); a tap skips it
  useEffect(() => { setRevealed(false); }, [o]);
  const oddsV = useOddsVersion();
  const lossRead = useMemo(() => (!o.won && !o.abandoned ? safeLossRead(company, o) : null), [o, company, oddsV]);
  // The lead (Q1 report 02): when the loss read gives no fix to apply (a herding tip), the best fix still leads if there is
  // one (raid/BestFix: the same advice ranking as the Menu's answer and the first-raid card).
  const altFix = useMemo(() => (!o.won && !o.abandoned && lossRead && lossRead.fix.kind !== 'apply' ? bestFix(company, o.dungeon) : null), [o, company, lossRead, oddsV]);
  // H1-010 (the lead's ruling): after a loss the first next task is the odds fix (nextTask's loss tier, `lossFix`); the
  // dock takes exactly that task, so the statement, GO, Now and What-next name one fix (h1-029: read from nextTask). The
  // loss read is the fallback.
  const adviceRow = useMemo(() => {
    if (o.won || o.abandoned) return null;
    // K1 Phase 3.3 (one ranking): H1's next-task engine, its first loss or Risky fix (tiers 2 and 3), as GO and the fix dock read it.
    try { const r = uxNextTask(company, Date.now(), localDateKey(new Date()), 3).find(t => (t.tier === 'loss' || t.tier === 'risky') && 'apply' in t.go && !!t.apply); return r ?? null; } catch { return null; }
  }, [o, company, oddsV]);
  const dockFix: { title: string; cost: string; apply: (c: CompanyState) => CompanyState } | null = adviceRow
    ? { title: adviceRow.title, cost: adviceRow.cost ?? 'Free', apply: adviceRow.apply! }
    : lossRead?.fix.kind === 'apply' ? lossRead.fix : altFix;
  // H1-013: when no fix lifts Long odds, the honest priced path under the Why. Read after paint (15–80 ms the first time).
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => {
    setNote(null);
    if (o.won || o.abandoned || company.raid) return;
    const id = setTimeout(() => { try { setNote(strengthNote(company, o.dungeon)?.line ?? null); } catch { setNote(null); } }, 0);
    return () => clearTimeout(id);
  }, [o, company, oddsV]);
  const fixFirst = !fixed && nextStaffed && !(autopilot !== 'off' && tooManyLosses) && !!dockFix;
  // Tommy (auto only after a clear): on a dungeon not yet cleared, the next raid waits for the player (no countdown).
  const autoOk = autoAllowed(company, nextN);
  const gateOpen = autopilot === 'continue' && autoOk && nextStaffed && !tooManyLosses && !leftByHand && !clocked && !fixFirst;
  const [countdown, setCountdown] = useState(gateOpen ? AUTO_NEXT_SECONDS : 0);
  const wasOpen = useRef(gateOpen);
  useEffect(() => { if (gateOpen && !wasOpen.current) setCountdown(AUTO_NEXT_SECONDS); wasOpen.current = gateOpen; }, [gateOpen]);
  const next = (c: CompanyState) => startRaid(settle(dismissOutcome(c)), nextN);
  useEffect(() => {
    if (autopilot !== 'continue' || !autoOk || !nextStaffed || tooManyLosses || leftByHand || clocked || fixFirst) { setCountdown(0); return; }
    if (countdown <= 0 || drawerOpen) return; // UI review: never launch a raid over an open drawer
    const t = window.setTimeout(() => { if (countdown === 1) act(c => (c.lastOutcome ? startRaid(autoContinuePrep(settle(dismissOutcome(c)), nextN), nextN) : c), 'card'); setCountdown(countdown - 1); }, 1000);
    return () => window.clearTimeout(t);
  }, [autopilot, autoOk, countdown, nextStaffed, nextN, act, tooManyLosses, drawerOpen, leftByHand, clocked, fixFirst]); // eslint-disable-line react-hooks/exhaustive-deps
  // Q1-018: while the statement is up, the document never stays scrolled sideways (a coach mark's scrollIntoView did it).
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const back = () => { if (window.scrollX !== 0) window.scrollTo(0, window.scrollY); };
    back();
    window.addEventListener('scroll', back, { passive: true });
    return () => window.removeEventListener('scroll', back);
  }, []);
  // v1.0 W5 R-087: the result, once per statement (it must not be dropped by the rate limit)
  useEffect(() => { announce(`${o.won ? 'Raid repelled' : o.abandoned ? 'Raid abandoned' : 'Raid lost: the heroes got away'}. ${o.partyName}. ${o.won ? `+${abbreviate(o.gold)} gold` : ''}`, { priority: 2 }); }, [o]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (countdown === AUTO_NEXT_SECONDS) announce(`Auto-continue: next raid in ${AUTO_NEXT_SECONDS} seconds.`, { priority: 0 }); }, [countdown]);
  // The forecast for the next party (the threat read at the doors, on a scratch copy). Only once the dungeon is staffed.
  const forecast = useMemo(() => (nextStaffed ? nextForecast(autopilot === 'continue' ? autoContinuePrep(company, nextN) : company, nextN) : null), [o, nextStaffed, nextN, oddsV]); // eslint-disable-line react-hooks/exhaustive-deps
  const pausedCard = autopilot !== 'off' && !o.won && !o.abandoned && tooManyLosses && nextStaffed;
  const why = !pausedCard ? lossRead : null;
  const stronger = !o.won ? strongerRows(company, o.dungeon).length : 0;
  const paused: { key: string; text: string } | null = autopilot !== 'continue' ? null
    : leftByHand ? { key: 'left', text: 'you left the raid. Start the next one when you\u2019re ready and Auto-continue picks up from there.' }
    : tooManyLosses ? null /* v1.0 UX pass 2: the LossPause card says why, the one fix and invites hand play */
    : !nextStaffed ? { key: 'staff', text: 'staff the new dungeon first.' }
    : fixFirst ? { key: 'fix', text: 'take the fix below first, or start the next raid yourself.' }
    : !autoOk ? { key: 'frontier', text: AUTO_LOCKED_LINE }
    : null;
  // Q3 perf budget (the lead: under 150 ms at 4× CPU): the Dungeons page mounts as a transition, so React renders it in
  // slices (it builds the board's DOM as it renders) instead of one ~200 ms task on the tap.
  const back = () => { stageNextBoard(); startTransition(() => act(c => settle(dismissOutcome(c)), 'tap')); };
  // E1b (doc 70 §3.6.6), behind economy v2: right after a clear, the engine's "Ready for Dungeon N · it pays ×…" card, with
  // "Go to Dungeon N" as the one red primary. The read runs scratch raids, so it comes one render behind (never in the tap).
  const readyFor = useDeferredValue<CompanyState | null>(ECON_V2.enabled && o.cleared ? company : null, null);
  const ready = useMemo(() => { if (!readyFor) return null; try { const r = readyForNext(readyFor); return r.ready && r.next !== null ? r : null; } catch { return null; } }, [readyFor]);
  const total = raidsToClear(company, o.dungeon);
  // S5, redesign C (frame 06): a won raid ends on one spend tied to what it did; taken once, Next raid leads again. It never
  // holds Auto-continue (its countdown keeps the primary), a clear or a ready-for-next card.
  const [spent, setSpent] = useState(false);
  useEffect(() => { setSpent(false); }, [o]);
  const [cReady, setCReady] = useState(!!partsC);
  useEffect(() => { if (C && !partsC) void loadC().then(() => setCReady(true), () => {}); }, [C]);
  const spend = useMemo(() => (C && cReady && partsC && o.won && !spent && !o.cleared ? partsC.spendFor(company, o) : null), [C, cReady, o, company, spent]);
  const spendFirst = !!spend && !fixFirst && countdown <= 0 && nextStaffed && !(ready && ready.next === nextN);
  const raidAgain = () => act(c => (c.lastOutcome ? next(c) : c), 'card');
  return <div className={`v4-screen v5-outcome pa-outcome ${o.won ? 'won' : 'lost'}`} data-pkga="results">
    {paused && <p className="v92-auto-banner" role="status" data-auto-paused={paused.key}>{paused.key === 'frontier' ? paused.text : <><b>Auto-continue paused:</b> {paused.text}</>}</p>}
    {stop && clockOut && !clocked && (countdown > 0 ? <StopCue compact reason={stop} onClockOut={clockOut} /> : <StopCue reason={stop} onClockOut={clockOut} supervisors={company.dungeons.some(x => !!x.manager)} />)}
    {clocked && <p className="v92-auto-banner ux2-clocked" role="status">Clocked out. Your shift report waits for you next time.{autopilot === 'continue' ? ' Auto-continue picks up when you start the next raid.' : ''}</p>}
    {pausedCard && <LossPause company={company} o={o} streak={streak} act={act}
      onHand={() => { onAutopilot('off'); act(c => (c.lastOutcome ? next(c) : c), 'card'); }} />}
    {autopilot !== 'off' && o.newDungeon && nextStaffed && <HandPlayInvite line="Next up: a brand-new floor plan. Play its first raid by hand to learn where the traps and forks are."
      action="Play the next raid by hand" onHand={() => onAutopilot('off')} />}
    <FirstLossPointer company={company} onBack={() => openStations(o.dungeon)} />
    {/* R2 (doc 69 step 2, lane 1 results; LANGUAGE C10): what happened, why, what next, on one page. The paper form's
        title and meta rows give way to a kicker line; the result is the big word with its stamp. */}
    <section className="v6-sheet pa-sheet s2-st" data-kind="statement" aria-labelledby="pa-st-title" data-won={o.won || undefined} data-revealed={revealed || undefined}
      onPointerDown={() => setRevealed(true)} /* R2: a tap skips the reveal from the first frame */>
      <header className="s2-st-head">
        <div className="s2-st-kicker"><h2 id="pa-st-title" className="s2-st-h2">Quarterly Statement</h2><span className="pa-kicker">{o.raidNo ? `Raid ${Math.min(o.raidNo, total)}` : 'Raid'} · {nameOf(d)} · {o.partyName}</span></div>
        <div className="s2-st-title"><p className="v6-outcome-headline pa-headline">{o.won ? 'Repelled' : o.abandoned ? 'Left by hand' : C ? 'Breached' : 'Escaped'}</p>
          <Stamp text={o.won ? 'Approved' : o.abandoned ? 'Void' : 'Written off'} tone={o.won ? 'approved' : 'void'} /></div>
      </header>
      <Numbers o={o} skip={revealed} />
      {C && <Suspense fallback={null}><RouteStripC company={company} o={o} /></Suspense>}
      {why && C && <Suspense fallback={null}><LossFixC company={company} o={o} why={why.why} herd={why.fix.kind === 'herd' ? why.fix.line : undefined} note={note} fix={dockFix} /></Suspense>}
      {why && !C && <WhyFix company={company} act={act} why={why} nextRaid={forecast?.raidNo ?? null} inDock={fixFirst} dockTitle={fixFirst ? dockFix?.title : undefined} note={note} />}
      {featureOn('leapfrog') && <Suspense fallback={null}><ClearanceLine company={company} onOpen={() => navigateTo({ room: 'tavern', section: 'competitor' })} /></Suspense>}{/* E9 leapfrog: the Dungeons room shows this page while a statement is up, so the held-expansion line is here too */}
      {ready && ready.next === nextN && <NextCard ready kicker="Ready" title={ready.text} go={`Go to D${ready.next}`} onGo={() => act(c => (c.lastOutcome ? next(c) : c), 'card')} />}
      {o.cleared && <p className="v4-unlock pa-unlock">Dungeon cleared. {o.newDungeon ? `${nameOf(dungeonOf(company, o.newDungeon))} is now open, and ` : ''}you can hire a supervisor to run {nameOf(d)} for passive income.</p>}
      {!o.won && !o.abandoned && <SoClose company={company} o={o} hideWhy />}{/* v1 juice R-015: the so-close line; the why is above */}
      {slots.stars ?? (st && !(C && !o.won) ? <StarRow o={o} s={st} /> : null)}{/* S5, redesign C (frame 07): a loss leads with the fix, not its empty stars */}
      <NemesisStatement company={company} o={o} />
      <Progress company={company} o={o} d={d} total={total}>{slots.progress ?? (hq && <StarBar company={company} n={o.dungeon} onReview={() => setReview('tap')} onRank={() => setSheet('rank')} />)}</Progress>
      {slots.bonus ?? <PettyCash company={company} act={act} o={o} autopilot={autopilot} />}
      {C && <Suspense fallback={null}><FiledLineC o={o} review={hq && reachedNow && reviewsDue(company, o.dungeon) > 0} onReview={() => setReview('tap')} /></Suspense>}
      {forecast && !(C && why && dockFix) && <NextUp f={forecast} company={company} />}{/* S5, redesign C: the fix card and Retry already read the next raid's odds */}
      {C && !o.won && !o.abandoned && <Suspense fallback={null}><ReplayCardC company={company} n={o.dungeon} onReplay={apply => act(c => apply(settle(c)), 'card')} /></Suspense>}
      <p className="pa-line" data-result-line>{resultLine(company, o)}</p>
      <div className="pa-links">
        {fixFirst && !C && <button type="button" className="v4-secondary pa-back" onClick={back}>Back to the dungeon</button>}{/* Q1-001: the dock holds Next raid and the fix */}
        <button type="button" className="v4-secondary" data-details onClick={() => setSheet('details')}>Details</button>
        {!o.won ? <button type="button" className="v4-secondary" data-get-stronger onClick={() => setSheet('stronger')}>Get stronger{stronger ? ` · ${stronger}` : ''}</button> : slots.winLink ?? (hq && <button type="button" className="v4-secondary" data-case-files onClick={() => setSheet('rank')}>Case files</button>)}
      </div>
    </section>
    <Coach company={company} act={act} />
    <StatementStinger company={company} o={o} /><GrandOpening company={company} o={o} autopilot={autopilot} onFiled={() => act(c => markSeen(c, 'managers'))} />
    {C ? <div className="v5-outcome-actions pa-dock" data-dock-c style={{ gridTemplateColumns: '1fr 1fr' }}>{/* S5, redesign C: one primary, then links (Retry is only a link) */}
      <div style={{ gridColumn: '1 / -1', display: 'grid' }}>
        {nextStaffed && fixFirst && dockFix ? <button type="button" className="v4-primary pa-next pa-fix-primary" data-loss-fix="apply"
            onClick={() => { act(dockFix.apply, 'level'); setFixed(true); armTapShield(); /* REX29-03 */ }}>
            <span className="pa-next-label"><b>Do the fix</b><small>{dockFix.title} · {dockFix.cost}</small></span></button>
          : spendFirst && spend ? <Suspense fallback={null}><SpendPrimaryC company={company} spend={spend} onDo={() => { act(spend.apply, 'level'); setSpent(true); armTapShield(); }} /></Suspense>
          : nextStaffed ? <NextButton label={ready && ready.next === nextN ? `Go to Dungeon ${nextN}` : o.newDungeon ? 'Next dungeon' : 'Next raid'} sub={nextSub(o, forecast)} countdown={countdown} secondary={pausedCard && lossRead?.fix.kind === 'apply'}
              onGo={raidAgain} onStop={countdown > 0 ? () => onAutopilot('path') : undefined} />
          : <button type="button" className="v4-primary pa-next" onClick={() => openStations(nextN)}>Staff the new dungeon</button>}
      </div>
      {!nextStaffed && featureOn('flatHires') && <div style={{ gridColumn: '1 / -1', display: 'grid' }}><Suspense fallback={null}><RefillDesksButton company={company} act={act} n={nextN} onDone={line => announce(line, { kind: 'toast' })} /></Suspense></div>}
      {nextStaffed && (fixFirst || spendFirst) && <button type="button" className="ds-btn ds-btn--ghost" data-raid-again onClick={raidAgain}>{fixFirst ? 'Retry anyway' : 'Next raid'}{forecast ? ` · ${forecast.label}` : ''}</button>}
      <button type="button" className="ds-btn ds-btn--ghost pa-back" onClick={back} style={nextStaffed && (fixFirst || spendFirst) ? undefined : { gridColumn: '1 / -1' }}>Back to the dungeon</button>
    </div> : <div className="v5-outcome-actions pa-dock">
      {!fixFirst && <button type="button" className="v4-secondary pa-back" onClick={back}>Back to the dungeon</button>}
      {nextStaffed
        ? <NextButton label={ready && ready.next === nextN ? `Go to Dungeon ${nextN}` : o.newDungeon ? 'Next dungeon' : 'Next raid'} sub={nextSub(o, forecast)} countdown={countdown} secondary={fixFirst || (pausedCard && lossRead?.fix.kind === 'apply')}
            onGo={() => act(c => (c.lastOutcome ? next(c) : c), 'card')} onStop={countdown > 0 ? () => onAutopilot('path') : undefined} />
        : <button type="button" className="v4-primary pa-next" onClick={() => openStations(nextN)}>Staff the new dungeon</button>}
      {!nextStaffed && featureOn('flatHires') && <div style={{ gridColumn: '1 / -1', display: 'grid' }}><Suspense fallback={null}><RefillDesksButton company={company} act={act} n={nextN} onDone={line => announce(line, { kind: 'toast' })} /></Suspense></div>}{/* S3 (the lead): after a clear, one free tap fills the new dungeon */}
      {nextStaffed && fixFirst && dockFix && (() => { const fix = dockFix; return <button type="button" className="v4-primary pa-fix-primary" data-loss-fix="apply"
          onClick={() => { act(fix.apply, 'level'); setFixed(true); armTapShield(); /* REX29-03 */ }}>
          <span className="pa-next-label"><b>Do it: {fix.title}</b><small>{fix.cost}{forecast?.raidNo ? ` · before raid ${forecast.raidNo}` : ''}</small></span></button>; })()}
    </div>}
    <Drawer open={sheet === 'details'} onClose={() => setSheet(null)} title="Statement details"><StatementDetails company={company} o={o} /></Drawer>
    <Drawer open={sheet === 'stronger'} onClose={() => setSheet(null)} title="Get stronger"><GetStronger company={company} act={act} n={o.dungeon} /></Drawer>
    {hq && <Drawer open={sheet === 'rank'} onClose={() => setSheet(null)} title={`${nameOf(d)} · Rank and case files`}><RankSheet company={company} act={act} n={o.dungeon} onReview={() => { setSheet(null); setReview('tap'); }} onStarted={() => setSheet(null)} /></Drawer>}
    {review && hq && <ReviewCeremony company={company} act={act} n={o.dungeon} origin={review === 'auto' ? 'game' : 'player'} onClose={() => setReview(false)} />}
  </div>;
}

function safeLossRead(c: CompanyState, o: RaidOutcome): ReturnType<typeof lossPauseRead> | null {
  try { return lossPauseRead(c, o); } catch { return null; }
}

/** Without Performance Stars, the raid's win/loss line (proposal §06 "Risks"). */
function resultLine(c: CompanyState, o: RaidOutcome): string {
  if (o.won) return `“${o.line}”`;
  if (o.abandoned) return 'You closed the doors early. Nothing is filed against the crew.';
  const theft = o.stolenGold || o.stolenItem ? `They took ${[o.stolenGold ? `${abbreviate(o.stolenGold)} gold` : '', o.stolenItem ? `a ${o.stolenItem.rarity} item` : ''].filter(Boolean).join(' and ')}.` : 'They took nothing.';
  void c;
  return theft;
}

/** Three big numbers that count up: gold, souls, gear. */
function Numbers({ o, skip = false }: { o: RaidOutcome; /** R2: the reveal was skipped: show the totals at once */ skip?: boolean }) {
  const gear = o.items.length;
  return <div className="pa-nums" role="list" aria-label="Takings">
    <Num icon={<UiIcon name="gold" />} value={o.gold} label="gold" delay={0} sign skip={skip} />
    <Num icon={<UiIcon name="soul" />} value={o.souls ?? 0} label="souls" delay={150} sign skip={skip} />
    <Num icon={<UiIcon name="chest" />} value={gear} label={o.issued ? 'gear, equipped' : 'gear'} delay={300} skip={skip} />
  </div>;
}
function Num({ icon, value, label, delay, sign = false, skip = false }: { icon: ReactNode; value: number; label: string; delay: number; sign?: boolean; skip?: boolean }) {
  const counted = useCountUp(value, delay);
  const shown = skip ? value : counted;
  return <div className="pa-num" role="listitem" aria-label={`${sign && value > 0 ? '+' : ''}${abbreviate(value)} ${label}`} data-value={value}>
    {icon}<b aria-hidden="true">{sign && value > 0 ? '+' : ''}{abbreviate(shown)}</b><small aria-hidden="true">{label}</small>
  </div>;
}
/** Count from 0 to `to` in 700 ms (ease-out); reduced motion and the server render show the number at once. */
export function useCountUp(to: number, delay = 0, ms = 700): number {
  const [v, setV] = useState(() => (typeof window === 'undefined' || prefersReducedMotion() || to <= 0 ? to : 0));
  useEffect(() => {
    if (prefersReducedMotion() || to <= 0 || typeof requestAnimationFrame === 'undefined') { setV(to); return; }
    let raf = 0; let t0 = 0;
    const tick = (t: number) => { if (!t0) t0 = t; const k = Math.min(1, (t - t0) / ms); setV(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) raf = requestAnimationFrame(tick); };
    const timer = window.setTimeout(() => { raf = requestAnimationFrame(tick); }, delay);
    return () => { window.clearTimeout(timer); cancelAnimationFrame(raf); };
  }, [to, delay, ms]);
  return v;
}

/** Ten pips toward the clear (or the parties needed) and what the clear opens. */
function Progress({ company, o, d, total, children }: { company: CompanyState; o: RaidOutcome; d: DungeonState; total: number; children?: ReactNode }) {
  const won = Math.min(total, d.raidsWon);
  const replay = d.cleared && !o.cleared;
  const opens = company.dungeons.some(x => x.n === d.n + 1) ? null : `clear opens D${d.n + 1}`;
  const line = replay ? `Cleared · ${won} of ${total} parties repelled` : `${won} of ${total} part${total === 1 ? 'y' : 'ies'} repelled${opens && !d.cleared ? ` · ${opens}` : ''}`;
  return <section className="pa-prog" aria-label={line}>
    <div className="pa-row"><span>{line}</span><b aria-hidden="true">{won}/{total}</b></div>
    <div className="pa-pips" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${Math.min(total, 10)}, 1fr)` }}>
      {Array.from({ length: Math.min(total, 10) }, (_, i) => {
        const at = Math.floor(((i + 1) * total) / Math.min(total, 10));
        const now = o.won && !replay && at === won && o.dungeon === d.n;
        return <i key={i} className={at <= won ? (now ? 'on now' : 'on') : ''} />;
      })}
    </div>
    {children}
  </section>;
}

/** The next party's faces and the forecast at the doors. */
function NextUp({ f, company }: { f: NextForecast; company: CompanyState }) {
  const where = f.dungeon !== company.lastOutcome?.dungeon ? `${nameOf(dungeonOf(company, f.dungeon))} · ` : '';
  const same = company.lastOutcome && !company.lastOutcome.won && f.partyName === company.lastOutcome.partyName;
  return <section className="pa-up" aria-label={`Next up: ${f.partyName}. Forecast: ${f.label}`} data-forecast={f.level}>
    <span className="pa-faces" aria-hidden="true">{f.heroes.slice(0, 4).map(h => <span key={h.id} className="pa-face"><CharacterSprite look={h.look} classId={h.classId} /></span>)}</span>
    <span className="pa-up-text"><b>Next: {same ? `${f.partyName}, again` : f.partyName}</b><small>{where}{f.replay ? 'A replay at top difficulty' : `Raid ${f.raidNo} · ${f.heroes.length} hero${f.heroes.length === 1 ? '' : 'es'}`}</small></span>
    <span className="pa-verdict" data-level={f.level}>{f.label}</span>
  </section>;
}

/** On a loss: why, and exactly one fix (the same read as the LossPause card; the full list is under Get stronger). */
function WhyFix({ company, act, why, nextRaid, inDock = false, dockTitle, note }: { company: CompanyState; act: Act; why: ReturnType<typeof lossPauseRead>; nextRaid: number | null; /** the fix is the dock's primary */ inDock?: boolean; /** the dock's fix, named here so the page shows one */ dockTitle?: string; /** H1-013 strengthNote line */ note?: string | null }) {
  void company;
  const { fix } = why;
  return <section className="pa-why" data-loss-why aria-label={`Why: ${why.why}`}>
    <div><b data-loss-reason>Why: {why.why}</b>{fix.kind === 'herd' && <small data-loss-fix="herd">{fix.line}</small>}{dockTitle ? fix.kind !== 'herd' && <small>{dockTitle}</small> : fix.kind === 'apply' && <small>{fix.title}</small>}{note && <small data-strength-note>{note}</small>}</div>
    {fix.kind === 'apply' && !inDock && <button type="button" className="pa-fix" data-loss-fix="apply" onClick={() => { act(fix.apply, 'level'); armTapShield(); /* REX29-03: the next fix renders under the finger */ }}>
      Do it<small>{fix.cost}{nextRaid ? ` · for raid ${nextRaid}` : ''}</small></button>}
  </section>;
}

/** The button's caption. H1 h1-033 (one odds word): the band word exactly as GO and the next card show it, never re-cased. */
function nextSub(o: RaidOutcome, f: NextForecast | null): string {
  if (!f) return o.newDungeon ? 'A brand-new floor plan' : '';
  return `${!o.won && f.partyName === o.partyName ? 'Retry' : 'Raid'} ${f.raidNo} · ${f.label}`;
}

/** The big Next raid button. Under Auto-continue it fills like a bar and carries a Stop chip. */
function NextButton({ label, sub, countdown, onGo, onStop, secondary = false }: { label: string; sub: string; countdown: number; onGo: () => void; onStop?: () => void; /** a fix is the primary (Q1-001) */ secondary?: boolean }) {
  const auto = countdown > 0;
  const filled = auto ? ((AUTO_NEXT_SECONDS - countdown + 1) / AUTO_NEXT_SECONDS) * 100 : 0;
  // K1 / lead ruling (one red primary per screen, GO owns it): while GO shows Defend or Resume raid this button does the
  // same thing, so it goes secondary; otherwise it stays red and marks itself so GO turns neutral.
  const page = usePagePrimary(GO_RAID_IDS);
  const red = !secondary && page.primary;
  return <div className="pa-next-wrap">
    <button type="button" className={`${red ? 'v4-primary' : 'v4-secondary'} pa-next`} {...(red ? page.mark : {})} data-auto-next={auto ? countdown : undefined} onClick={onGo}
      aria-label={auto ? `${label}: starts when the bar fills, in ${countdown} seconds. Tap to start now` : undefined}>
      {auto && <span className="pa-fill" aria-hidden="true" style={{ width: `${filled}%` }} />}
      <span className="pa-next-label"><b>{label}</b>{auto ? <small className="v5-autonext">Auto-continue · next raid in {countdown}…</small> : sub && <small>{sub}</small>}</span>
    </button>
    {onStop && <button type="button" className="pa-stop" onClick={onStop} aria-label="Stop Auto-continue">Stop</button>}
  </div>;
}

/** Everything the old statement listed: the ledger, the line, the loot, the calls, the cameos (one tap away). */
export function StatementDetails({ company, o }: { company: CompanyState; o: RaidOutcome }) {
  const bones = o.bones ?? 0, gems = o.gems ?? 0;
  const rows = [
    ...(o.won ? [{ label: 'Raid pot, loot sack & hero purses', value: `+${abbreviate(o.gold)} gold`, tone: 'gain' as const }] : o.gold > 0 ? [{ label: 'Consolation (heroes downed)', value: `+${abbreviate(o.gold)} gold`, tone: 'gain' as const }] : []),
    ...(o.streakPct ? [{ label: 'Desk streak bonus (in the gold above)', value: `+${o.streakPct}%`, tone: 'gain' as const }] : []), // v1.0 W2 R-074
    ...(o.stolenGold ? [{ label: <Term word="Theft" />, value: `−${abbreviate(o.stolenGold)} gold`, tone: 'loss' as const }] : []),
    ...(o.stolenItem ? [{ label: 'Treasure stolen', value: `${o.stolenItem.rarity} item`, tone: 'loss' as const }] : []),
    ...(o.souls ? [{ label: 'Souls collected', value: `+${abbreviate(o.souls)}`, tone: 'gain' as const }] : []),
    ...(bones ? [{ label: <><Term word="Bones" /> (board actions)</>, value: `+${abbreviate(bones)}`, tone: 'gain' as const }] : []),
    ...(gems ? [{ label: 'Gems', value: `+${gems}`, tone: 'gain' as const }] : []),
    { label: 'Staff training (XP)', value: `+${abbreviate(o.xp)}` },
    ...(o.items.length ? [{ label: 'Assets acquired', value: `${o.items.length} item${o.items.length === 1 ? '' : 's'}` }] : []),
    ...(o.milestoneCrate ? [{ label: `Milestone crate (raid ${o.milestoneCrate.raids} here)`, value: `Supply Crate: ${o.milestoneCrate.items} item${o.milestoneCrate.items === 1 ? '' : 's'}`, tone: 'gain' as const }] : []),
    ...(o.director && isUnlocked(company, 'directors') ? [{ label: o.director.joined ? 'Joined the Board of Directors' : 'Director tenure', value: o.director.joined ? directorName(o.director.id) : `${directorName(o.director.id)} · tenure ${o.director.tenure}`, tone: 'gain' as const }] : []),
    ...(o.temps ? [{ label: `Temp payroll (${o.temps} temp${o.temps === 1 ? '' : 's'})`, value: `−${abbreviate(o.salary ?? 0)}`, tone: 'loss' as const }] : []),
    ...(o.issued ? [{ label: 'Issued to crew (auto-equip)', value: `${o.issued} change${o.issued === 1 ? '' : 's'}` }] : []),
    ...(o.exitVoucher ? [{ label: 'Exit Interview voucher', value: `${o.exitVoucher}/${EXIT_INTERVIEW.cap}`, tone: 'gain' as const }] : []),
    ...(o.voucherGold ? [{ label: `Exit Interview (vouchers full at ${EXIT_INTERVIEW.cap}): paid as a hire`, value: `+${abbreviate(o.voucherGold)}`, tone: 'gain' as const }] : []),
    ...(directiveRow(o) ? [directiveRow(o)!] : []),
  ];
  return <div className="pa-details" data-statement-details>
    <blockquote>“{o.line}”</blockquote>
    {!o.won && !o.abandoned && <SoClose company={company} o={o} />}
    <LootCeremony won={o.won} abandoned={!!o.abandoned} gold={o.gold} souls={o.souls ?? 0} items={o.items.length} stolen={!!o.stolenGold || !!o.stolenItem} />
    <Ledger rows={rows} />
    <YourCalls company={company} o={o} />
    {o.director && isUnlocked(company, 'directors') && (() => { const line = directorLine(o.director.id, o.director.joined ? 'join' : 'tenure', `${o.dungeon}:${o.raidNo ?? ''}`); return line ? <blockquote className="v8-director-line">{directorName(o.director.id)}: “{line}”</blockquote> : null; })()}
    {o.exitVoucher ? <p className="v8-exit-interview" data-exit-voucher={o.exitVoucher}><b>Exit Interview:</b> one of the heroes wants a job. Voucher for a free hire ({o.exitVoucher}/{EXIT_INTERVIEW.cap}). <small>Use the <Term word="Voucher">voucher</Term> in Hire.</small></p> : null}
    {o.items.length > 0 && <div className="v5-loot-pour" role="img" aria-label="Gear acquired">{o.items.map((it, i) => <span key={i} style={{ animationDelay: `${i * 110}ms` }}><GearIcon defId={it.defId} rarity={it.rarity} /></span>)}</div>}
    {o.won && o.items.length > 0 && <StaffCameo roles={['appraiser']} staffKey="appraiser" line={`${o.items.length} piece${o.items.length === 1 ? '' : 's'} of gear logged into the vault.`} className="compact" />}
    {!o.won && !o.abandoned && <StaffCameo roles={['security']} staffKey={`stations#${company.seed}:${o.dungeon}:${o.raidNo}:${company.counters.raids}`} fallbackLine="In my defence, they had a very convincing clipboard." className="compact" />}
  </div>;
}
