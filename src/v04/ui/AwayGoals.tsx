import { OFFLINE, offlinePayHours } from '../engine/data05';
import { navigateTo, resumeRaid, startDefend } from './help/runStep'; // H1 h1-021, h1-022, h1-025
import { useOddsVersion } from './useOddsVersion'; // H1 h1-020: read the advice again once its odds are in
import { EMPIRE_RULES } from '../engine/branchRules'; // Package C rules batch 1: the in-tray
import { requestBranchOffices } from './empire/branchRequest'; // Package C step 4 (DEMO-1: the small module, bundle budget)
import './empire/empire.css';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CompanyState } from '../engine/company';
import { AWAY_MIN_HOURS, awaySummary, collectAll, type AwaySummary } from '../engine/away';
import { themeText } from '../engine/content05';
import { dungeonName } from '../engine/data05';
import { ensureDaily, localDateKey } from '../engine/daily';
import { abbreviate } from '../engine/format';
import { longGoal, nextGoals, type Goal, type GoalLink, type GoalTab } from '../engine/goals';
import { isUnlocked } from '../engine/unlocks'; // v0.8 rollout
import { UiIcon } from './art';
import type { Act } from './act';
import { DailyBriefingPanel, objectiveText } from './DailyBriefing';
import { Drawer, OverlayTurn, anyDrawerOpenNow } from './paper';
import { Preview } from './Unlocks'; // v0.9.2 R-051
import { buzz, play } from './sound';
import type { NextStep } from '../engine/nextStep'; // v1.0 W4 R-049
import { uxNextTask } from './ux2/nowSteps'; // v1.0 UX pass 2 (#7, #8): batched rows
import { NextStepButton } from './guide/NextStep';
import { sinceYouLeft } from './polish/headlines'; // v1.0 polish R-047
import { startTour } from './guide/Spotlight';
import { FIRST_HOME_TOUR, stepTour } from './guide/tours';
import { FIRST_HOME_MARK, emptyBossDesk, firstHomeDue } from './guide/Cues';
import { guideHolder } from './guide/queue';
import { markSeen } from './help/seen';
import { postOf } from '../engine/dungeon';
import { endlessHolds } from '../engine/endless/hold'; // E2: held by the Endless Dungeon is not on the bench
import { introAllows } from '../engine/intro/progress'; // v1.0 E6
import './away.css';
import { Odometer as SysOdometer } from './system/Odometer'; // Package D §6
import { collect } from './system/collect';
import { reducedMotion } from './system/feel';
import type { ShiftReport } from './polish/shift'; // Package C §7: the shift report rides on the welcome-back sheet // Package D §6: source, travel, landing, settle

/**
 * v0.8 WP-05 (the "While you were away" haul sheet and Collect all) and WP-11 (the Now / Today / Long goals strip).
 * Paper Material (art direction §2.2, §2.6): the sheet is a cream statement at z4 that pops up on a spring; the tally
 * counts up line by line; the stamp slams with a small paper spring; lists never bounce.
 */

const reduceMotion = () => reducedMotion(); // Package D: Settings › Motion, else the OS
const hoursText = (h: number) => (h >= 1 ? `${Math.floor(h)} h${h % 1 >= 1 / 60 ? ` ${Math.round((h % 1) * 60)} min` : ''}` : `${Math.max(1, Math.round(h * 60))} min`);
/**
 * v0.9.2 R-070 (REX-15): the haul sheet's "Away" line. Hours under two days, whole days after that, "30+ days" past a
 * month (a repaired save's `lastClaim` of 0 reads as half a million hours otherwise), and the cap when supervisors stopped.
 */
export function awayText(hours: number, capped: boolean, capHours: number): string {
  const text = hours < 48 ? hoursText(hours) : hours < 30 * 24 ? `${Math.floor(hours / 24)} days` : '30+ days';
  // v0.11.1: pay tapers after OFFLINE.fullHours (docs/44 §6); a long absence banks about an hour, so never claim a 12 h shift.
  if (EMPIRE_RULES.branches) return hours > EMPIRE_RULES.trayHours ? `${text} (the in-tray holds ${Math.round(EMPIRE_RULES.trayHours * 60)} min)` : text; // Package C batch 1
  return capped ? `${text} (supervisors' pay tapers off after ${Math.round(OFFLINE.fullHours * 60)} min)` : text;
}
/** v0.9.2 R-069 (REX-12): the wallet chip a chit flies to (the v0.8 WP-14 chips carry `data-currency`). */
export const walletTarget = (currency: 'gold' | 'souls') => (typeof document === 'undefined' ? null : document.querySelector(`.v4-wallet [data-currency="${currency}"]`));

/**
 * Count from `from` to `to` over `ms` after `delay` (one frame under reduced motion). `ticks`: the collect odometer's
 * counter clicks while it rolls and its ding as it lands (doc 62 §2; sound.ts keeps the clicks ≥ 30 ms apart).
 */
export function useCountUp(to: number, { from = 0, ms = 520, delay = 0, ticks = false }: { from?: number; ms?: number; delay?: number; ticks?: boolean } = {}): number {
  const [value, setValue] = useState(() => (reduceMotion() || typeof window === 'undefined' ? to : from));
  useEffect(() => {
    if (reduceMotion() || from === to) { setValue(to); return; }
    let raf = 0; const start = performance.now() + delay;
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - start) / ms));
      setValue(Math.round(from + (to - from) * (1 - (1 - k) ** 3)));
      if (ticks && k > 0) play(k < 1 ? 'odometer_tick' : 'odometer_land');
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, from, ms, delay, ticks]);
  return value;
}

/** Package D §6: the wallet number is the system's one Odometer (rolling digits, up and down); kept here for old imports. */
export function Odometer({ value }: { value: number }) { return <SysOdometer value={value} className="v8-odo" />; }

/** Package D §6: chits fly from `from` to the wallet in the HUD (system/collect.ts; no travel under reduced motion). */
function flyChits(from: Element | null, pay: () => void, gold: number, souls: number, extra: { rows?: Element[]; caption?: string; press?: 'light' | 'medium' } = {}) {
  return collect({ from, gold, souls, ...extra }, pay);
}

/** Should the haul sheet open? On app open, and on resume after at least 15 minutes hidden. */
export function useAwaySheet(company: CompanyState): [boolean, () => void] {
  const latest = useRef(company); latest.current = company;
  // v0.9.2 R-023: decided on the first render, so nothing else (an explainer) opens first and ends up under it.
  const [open, setOpen] = useState(() => typeof document !== 'undefined' && awaySummary(company, Date.now()).meaningful);
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (awaySummary(latest.current, Date.now()).meaningful) setOpen(true);
    let hiddenAt = document.visibilityState === 'hidden' ? Date.now() : 0;
    const change = () => {
      if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
      const gone = hiddenAt ? (Date.now() - hiddenAt) / 3_600_000 : 0;
      hiddenAt = 0;
      if (gone >= AWAY_MIN_HOURS && awaySummary(latest.current, Date.now()).meaningful) setOpen(true);
    };
    document.addEventListener('visibilitychange', change);
    return () => document.removeEventListener('visibilitychange', change);
  }, []);
  return [open, useCallback(() => setOpen(false), [])];
}

/** Package C §7: the last shift in one line, numbers first ("Last shift, 24 min: 6 raids won, 1 lost, +12.4K gold. Best: …"). */
export function shiftLine(r: ShiftReport): string {
  const min = Math.max(1, Math.round((r.endedAt - r.startedAt) / 60_000));
  const len = min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`;
  return `Last shift, ${len}: ${r.won} raid${r.won === 1 ? '' : 's'} won${r.lost ? `, ${r.lost} lost` : ''}${r.gold > 0 ? `, +${abbreviate(r.gold)} gold` : ''}.${r.best ? ` Best: ${r.best.text}.` : ''}`;
}

function TallyRow({ to, delay }: { to: number; delay: number }) {
  const v = useCountUp(to, { delay, ticks: true });
  return <>+{abbreviate(v)}</>;
}

/** The "While you were away" sheet: totals across every supervised dungeon and one Collect all. */
export function AwaySheet({ company, act, open, onClose, now: fixedNow, onDefend, shift = null }: { company: CompanyState; act: Act; open: boolean; onClose: () => void; now?: number; /** v0.10 navigation: "Collect & defend" (collect, close, open the next raid). */ onDefend?: () => void;
  /** Package C §7: the welcome-back sheet is the shift report: the report due now, filed when the sheet closes */ shift?: ShiftReport | null }) {
  const [snapshot, setSnapshot] = useState<AwaySummary | null>(null);
  const [filed, setFiled] = useState(false);
  const tally = useRef<HTMLDivElement>(null);
  // Package D prototype 07: the away sheet is the family's sheet (the shared Drawer, on the 'away' turn V04App holds),
  // so Back and Escape, the battle hold (v0.9.1) and focus (JUN-21) come with it.
  // Freeze the totals when the sheet opens, so the tally counts up once rather than ticking with the clock.
  useEffect(() => { if (open) { setSnapshot(awaySummary(company, fixedNow ?? Date.now())); setFiled(false); } else setSnapshot(null); }, [open]);
  const s = snapshot ?? (open ? awaySummary(company, fixedNow ?? Date.now()) : null);
  // v1.0 polish (R-047): "Since you left" headlines, read once when the sheet opens (with the totals)
  const news = useMemo(() => (s ? sinceYouLeft(company, s, localDateKey(new Date(fixedNow ?? Date.now()))) : []), [s]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!open || !s) return null;
  const collectNow = () => {
    if (filed) return;
    // Package D §6 (prototype 04): every row of the haul bursts 80 ms apart into one shower, the success haptic, the
    // engine pays one frame after the press is painted, the odometers start on the first landing, and the sheet falls
    // only after the last chit has landed.
    const rows = [...(tally.current?.querySelectorAll('.em-haul span') ?? [])];
    const run = flyChits(tally.current?.querySelector('.em-haul b') ?? tally.current, () => act(c => collectAll(c, Date.now())), s.gold, s.souls,
      { rows, press: 'medium', caption: s.gold > 0 ? `+${abbreviate(s.gold)} · ${hoursText(Math.max(1 / 60, tray ? Math.min(s.awayHours, EMPIRE_RULES.trayHours) : offlinePayHours(Math.min(s.awayHours, s.capHours))))} of work` : undefined });
    buzz(20);
    window.setTimeout(() => play('stamp'), 160); // v1 juice R-008: coins, then the FILED stamp
    setFiled(true);
    window.setTimeout(onClose, reduceMotion() ? 200 : Math.max(900, run.doneAt + 120));
  };
  // Package C step 6 (docs/proposals/pkg-C §7, prototype 05) on today's rules: the haul first, the taper drawn as one
  // bar (full pay for the first 30 min, then a fading tail), at most three headlines, one Collect with the haul on it.
  const away = Math.min(s.awayHours, s.capHours);
  const tray = EMPIRE_RULES.branches; // Package C rules batch 1: the 30-minute in-tray replaces the taper
  const paid = tray ? Math.min(away, EMPIRE_RULES.trayHours) : offlinePayHours(away);
  const fullW = tray ? Math.min(100, (paid / EMPIRE_RULES.trayHours) * 100) : Math.min(100, (Math.min(away, OFFLINE.fullHours) / s.capHours) * 100);
  const tailW = tray ? 0 : Math.max(0, (Math.max(0, away - OFFLINE.fullHours) / s.capHours) * 100);
  const haul = [`+${abbreviate(s.gold)} gold`, s.souls ? `+${abbreviate(s.souls)} souls` : '', s.gems ? `+${s.gems} gem${s.gems === 1 ? '' : 's'}` : '', s.items ? `+${s.items} gear` : ''].filter(Boolean).join(' · ');
  // v1.0 S4 (I1, Sheet grammar §4): handle and title, one line of why, the haul as one figure, one deep-red Collect all
  // and one secondary. The taper or in-tray explainer sits behind a "?" (C7: no explainer over two lines on the face).
  const h = s.awayHours, awayFor = h < 48 ? hoursText(h) : h < 30 * 24 ? `${Math.floor(h / 24)} days` : '30+ days'; // the taper itself is behind the ?
  const why = `Away ${awayFor} · ${s.dungeons.length} ${s.dungeons.length === 1 ? 'supervisor' : 'supervisors'} kept working`;
  const explain = tray
    ? `${paid >= EMPIRE_RULES.trayHours ? `In-tray: ${Math.round(EMPIRE_RULES.trayHours * 60)} min of takings · full, waiting for you` : `In-tray ${Math.round(fullW)}% full · ${Math.round((EMPIRE_RULES.trayHours - paid) * 60)} min of room left`}. Branches fill it for ${Math.round(EMPIRE_RULES.trayHours * 60)} min after you leave, then wait. Nothing is lost.`
    : s.awayHours > OFFLINE.fullHours ? `Supervisors earn full pay while you play and for ${Math.round(OFFLINE.fullHours * 60)} min after you leave, then less and less: this stretch paid about ${Math.round(paid * 60)} min. They stop at ${s.capHours} h.` : null;
  const bar = tray || s.awayHours > OFFLINE.fullHours;
  return <OverlayTurn.Provider value="away"><Drawer open onClose={onClose} title="While you were away" inline modal className="v8-away em-away">{/* H1 h1-032: modal (the lead, Q3's B2) */}
        <p className="v1s4-away-why" data-away-why>{why}</p>
        {(news.length > 0 || shift) && <section className="v1p-news" aria-labelledby="v1p-news-h">
          <h3 className="v1p-news-h" id="v1p-news-h">Since you left</h3>
          <ul>{shift && <li data-headline="last-shift">{shiftLine(shift)}</li>}{news.slice(0, shift ? 1 : 2).map(h => <li key={h.id} data-headline={h.id}>{h.text}</li>)}</ul>
        </section>}
        <div ref={tally} className="v8-away-tally">
          <p className="em-haul"><b><TallyRow to={s.gold} delay={120} /></b><span>gold{s.souls ? <> · <TallyRow to={s.souls} delay={240} /> souls</> : null}{s.gems ? <> · +{s.gems} gem{s.gems === 1 ? '' : 's'}</> : null}{s.items ? <> · +{s.items} gear</> : null}</span></p>
          {bar && <div className="em-tray" data-tray={tray ? 'in-tray' : ''}>
            <div className="em-tray-bar" role="img" aria-label={tray ? `In-tray ${Math.round(fullW)}% full` : `Paid about ${Math.round(paid * 60)} minutes of takings for ${hoursText(away)} away`}>
              <i style={{ width: `${fullW}%` }} />{!tray && <i style={{ left: `${fullW}%`, width: `${tailW}%` }} />}</div>
          </div>}
          {explain && <details className="v1s4-away-help"><summary aria-label="How away pay works">?</summary><small>{explain}</small></details>}
        </div>
        {/* Reserved for a future "×2 haul" (ads/pass, v0.9): hidden, keeps its place in the layout contract. */}
        <div className="v8-away-slot" data-slot="double-haul" hidden aria-hidden="true" />
        <button type="button" className="ds-btn ds-btn--primary ds-btn--wide ds-press v8-away-collect" disabled={filed} aria-describedby="em-away-haul" onClick={collectNow}>{filed ? 'Collected' : 'Collect all'}</button>
        <small id="em-away-haul" className="a11y-sr">{haul}</small>
        {!filed && (onDefend
          ? <button type="button" className="ds-btn ds-btn--secondary ds-btn--wide ds-press v10-away-defend" onClick={() => { if (filed) return; setFiled(true); onDefend(); }}>Collect &amp; defend</button>
          : s.dungeons.length > 0 && <button type="button" className="ds-btn ds-btn--secondary ds-btn--wide ds-press" data-open-branches onClick={() => { act(c => collectAll(c, Date.now()), 'coin'); setFiled(true); onClose(); requestTab('company'); requestBranchOffices(); }}>Collect &amp; open Branch Offices</button>)}
  </Drawer></OverlayTurn.Provider>;
}

// ---------- WP-11 goals strip ----------
const TAB_EVENT = 'da:v08-tab';
/** Ask the app shell to switch tabs (the strip lives deep inside Home). */
export function requestTab(tab: GoalTab) { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(TAB_EVENT, { detail: tab })); }
export function useTabRequests(onTab: (tab: GoalTab) => void) {
  const ref = useRef(onTab); ref.current = onTab;
  useEffect(() => {
    const on = (e: Event) => ref.current((e as CustomEvent<GoalTab>).detail);
    window.addEventListener(TAB_EVENT, on);
    return () => window.removeEventListener(TAB_EVENT, on);
  }, []);
}

export type HomeLink = Exclude<GoalLink, { tab: GoalTab } | { collect: true } | { briefing: true }>;

function Cell({ label, goal, sub, onClick }: { label: string; goal: Goal; sub?: string; onClick: () => void }) {
  // v1.0 W5 R-034: named by its visible text (WCAG 2.5.3), with the dot's meaning in screen-reader text
  return <button type="button" className="v8-goal" data-free={goal.free ? 'true' : undefined} data-goal={goal.id} onClick={onClick}>
    <span className="v8-goal-label">{label}<span className="a11y-sr">:</span>{goal.free && <><i className="v8-goal-dot" aria-hidden="true" /><span className="a11y-sr"> (free to claim)</span></>}</span>
    <span className="v8-goal-text">{goal.text}</span>
    {sub && <small className="v8-goal-sub">{sub}</small>}
  </button>;
}

/**
 * v1.0 polish (JUN-12, R-063): on a short screen Home folds its cards into one desk row: the Now cell and a "More" toggle.
 * `before` and `after` are the cards that open with it (next party, supervisor; staffing plan, departments).
 */
export interface DeskFold { open: boolean; onToggle: () => void; before: ReactNode; after: ReactNode; /** a free claim is folded away */ dot?: boolean;
  /** Package A 03 (board first, change 20261225-claude-dungeons-first-001): the row's own tools after Now (Edit, Office)
   *  replace the More toggle, and the panel lives in the screen's Office sheet instead of under the row. */
  row?: (dot: boolean) => ReactNode }
export const DESK_PANEL_ID = 'v1p-desk-panel';

/** Now / Today / Long: three compact cells under the dungeon header. Each is one tap to its screen. */
export function GoalsStrip({ company, act, onHome, today: fixedToday, now: fixedNow, desk }: { company: CompanyState; act: Act; onHome: (link: HomeLink) => void; today?: string; now?: number; desk?: DeskFold }) {
  const today = fixedToday ?? localDateKey(new Date());
  const [tick, setTick] = useState(() => fixedNow ?? Date.now());
  useEffect(() => { if (fixedNow !== undefined) return; const t = window.setInterval(() => setTick(Date.now()), 15000); return () => window.clearInterval(t); }, [fixedNow]);
  const stored = company.daily?.date;
  useEffect(() => { if (stored !== today) act(c => ensureDaily(c, today)); }, [stored, today, act]);
  const [briefing, setBriefing] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const goals = nextGoals(company, fixedNow ?? tick, today);
  // v1.0 W4 (R-049): Now is the next-step helper's first row (free blockers before paid upgrades); the list opens below.
  const minute = Math.floor((fixedNow ?? tick) / 60_000);
  const oddsV = useOddsVersion(); // H1 h1-020: the Now row after a loss is the odds-ranked fix
  const first = useMemo(() => uxNextTask(company, fixedNow ?? tick, today, 1)[0], [company, minute, today, oddsV]); // H1 h1-022: the one next-task engine (GO's first task) // v1.0 UX pass 2: batched (#8) // eslint-disable-line react-hooks/exhaustive-deps
  const loadSteps = useCallback(() => uxNextTask(company, Date.now(), today), [company, today]);
  const nowCell: Goal = first ? { id: first.id, text: first.text, detail: first.detail ?? first.cost, free: CLAIMS.has(first.id), go: { tab: 'company' } } : goals.now;
  // v1.0 W4 (R-007 a, JUN-04): a new company's first Home points at the empty boss room, once.
  const firstHome = firstHomeDue(company);
  useEffect(() => {
    if (!firstHome) return;
    const t = window.setTimeout(() => {
      const gate = emptyBossDesk(company, company.dungeons[0]!.n);
      if (!gate || anyDrawerOpenNow() || guideHolder()) return;
      act(c => markSeen(c, FIRST_HOME_MARK));
      startTour({ id: 'first-home', steps: FIRST_HOME_TOUR(gate, false, company.monsters.some(m => !postOf(company, m.uid) && !endlessHolds(company, m.uid))) }); // v1.0 UX pass 2 (#7)
    }, 1200);
    return () => window.clearTimeout(t);
  }, [firstHome]); // eslint-disable-line react-hooks/exhaustive-deps
  const run = (s: NextStep) => {
    const g = s.go, tour = stepTour(s);
    if ('apply' in g) { play('tap'); if (s.apply) act(s.apply, 'coin'); }
    else if ('staffing' in g) play('tap');
    else if ('resume' in g) { play('tap'); resumeRaid(); } // H1 h1-021
    else if ('defend' in g) { play('tap'); startDefend(); } // H1 h1-022
    else if ('place' in g) { play('tap'); navigateTo({ room: g.place }); } // H1 h1-025: File the report → the Tavern
    else if ('boss' in g) { play('tap'); onHome({ dungeon: g.n }); }
    else if ('chair' in g) { play('tap'); onHome({ dungeon: g.chair }); }
    else go(g);
    if (tour.length) startTour({ id: `step:${s.id}`, steps: tour });
  };
  const go = (link: GoalLink) => {
    play('tap');
    if ('collect' in link) {
      const all = awaySummary(company, Date.now());
      flyChits(strip.current?.querySelector('[data-goal="collect"]') ?? null, () => { act(c => collectAll(c, Date.now())); setTick(Date.now()); }, all.gold, all.souls); // Package D §6
      buzz(20);
    } else if ('briefing' in link) setBriefing(true);
    else if ('tab' in link) requestTab(link.tab);
    else onHome(link);
  };
  // v0.8 rollout: Case Files goals wait for the Case Files department (an empty binder leaves the dungeon clear or buyout).
  const long = goals.long?.id.startsWith('casefile:') && !isUnlocked(company, 'case_files') ? longGoal({ ...company, album: {}, albumClaimed: [] }) : goals.long;
  const todaySub = goals.today.detail ?? (goals.today.open ? objectiveText(goals.today.open) : undefined);
  const nowEl = <Cell label="Now" goal={nowCell} sub={nowCell.detail} onClick={() => (first ? run(first) : go(goals.now.go))} />;
  const todayEl = isUnlocked(company, 'daily_briefing') && <Preview company={company} id="daily_briefing"><Cell label="Today" goal={goals.today} sub={todaySub} onClick={() => go(goals.today.go)} /></Preview>; /* v0.8 rollout; v0.9.2 R-051 */
  const longEl = long && <Cell label="Long" goal={long} sub={long.detail} onClick={() => go(long.go)} />;
  const briefingDrawer = <Drawer open={briefing} onClose={() => setBriefing(false)} title="Briefing">
    <DailyBriefingPanel company={company} act={act} today={today} />
  </Drawer>;
  const nextList = <NextStepButton first={first} load={loadSteps} onRun={run} />; /* v1.0 W4 R-049: a self-contained mount (the nav overhaul can move it) */
  // E6: in Dungeon 1 the walkthrough is the only guide voice, so the strip is absent (not greyed) until it opens.
  if (!introAllows(company, 'goals_strip')) return null;
  if (desk) {
    // v1.0 polish (R-063): the desk row. Now stays one tap away; everything else opens under "More".
    const dot = desk.dot || (!!todayEl && !!goals.today.free) || !!long?.free;
    return <div className="v1p-desk" ref={strip} data-desk={desk.open ? 'open' : 'closed'}>
      <div className="v1p-desk-row v8-goals" role="group" aria-label="Goals">
        {nowEl}
        {desk.row ? desk.row(dot) : <button type="button" className="v1p-desk-toggle" aria-expanded={desk.open} aria-controls={DESK_PANEL_ID} onClick={() => { play('tap'); desk.onToggle(); }}
          aria-label={`More: next party, supervisor, goals and staffing${dot && !desk.open ? ' (something free to claim)' : ''}`}>
          <span>{desk.open ? 'Less' : 'More'}</span><i className="v1p-chevron" aria-hidden="true" />{dot && !desk.open && <i className="v8-goal-dot" aria-hidden="true" />}
        </button>}
      </div>
      {desk.open && !desk.row && <div className="v1p-desk-panel" id={DESK_PANEL_ID}>
        {desk.before}
        {(todayEl || longEl) && <div className="v8-goals v1p-desk-goals" role="group" aria-label="More goals">{todayEl}{longEl}</div>}
        {nextList}
        {desk.after}
      </div>}
      {briefingDrawer}
    </div>;
  }
  return <><div className="v8-goals" ref={strip} role="group" aria-label="Goals">
    {nowEl}{todayEl}{longEl}
    {briefingDrawer}
  </div>
  {nextList}
  </>;
}
/** The rows that are "something free to claim" (WP-11: the only ones that earn the red dot). */
const CLAIMS = new Set(['collect', 'briefing', 'free-hire', 'case-files']);
