/**
 * Live events · the Events hub (doc 72 §5, prototypes events/hub and events/track): This week (the headline, the next
 * steps, Today's Job, the Fire Drill, the finale), the Track (30 steps, Claim all) and the week's mini-game.
 */
import { useEffect, useRef } from 'react';
import type { CompanyState } from '../../engine/company';
import { abbreviate } from '../../engine/format';
import {
  EVENT_TEXT, FLASH_TEXT, TRACK, WEEKDAYS, claimAll, claimJob, claimStep, claimable, dayNumber, dismissFinale, drillLive, frontierWinGold, frontierWinSouls, hourText, instanceWeek, jobDone, jobProgress, JOB_TEXT,
  nextNeed, rainCheckOpen, startRainCheck, stepThreshold, stepsReached, weekPlan, weekday, type HeadlineId, type Step,
} from '../../engine/liveEvents';
import type { Act } from '../act';
import { BagIcon, BinIcon, BpIcon, TapeIcon, TicketIcon } from './icons';
import { Shredder } from './Shredder';
import { GameRoom, GAME_TITLE } from './games'; // E3b SEAM: the rotation's mini-games
import { currentGame } from '../../engine/liveEvents/events/play'; // E3b SEAM
import { closeEvents, openEvents, useClock, useEventsOpen } from './store';
import './liveEvents.css';

const n = (v: number) => Math.round(v).toLocaleString('en-US');
export function stepText(c: CompanyState, s: Step): string {
  const parts: string[] = [];
  if (s.gold) parts.push(`${abbreviate(Math.round(s.gold * frontierWinGold(c)))} gold`);
  if (s.souls) parts.push(`${abbreviate(Math.round(s.souls * frontierWinSouls(c)))} souls`);
  if (s.redTape) parts.push(`+${s.redTape} Red Tape`);
  if (s.tickets) parts.push(`+${s.tickets} Raffle Tickets`);
  if (s.swag) parts.push(`+${s.swag} Swag Bag`);
  if (s.gems) parts.push(`+${s.gems} gems`);
  if (s.crate) parts.push(`${s.crate[0]!.toUpperCase()}${s.crate.slice(1)} Crate`);
  if (s.cosmetic) parts.push('die skin');
  return parts.join(' · ');
}
const StepIcon = ({ s }: { s: Step }) => (s.redTape ? <TapeIcon size={26} /> : s.tickets ? <TicketIcon size={26} /> : s.swag ? <BagIcon size={26} /> : s.crate ? <BinIcon size={26} jackpot /> : <BpIcon size={26} />);

function StepTile({ c, i, onClaim }: { c: CompanyState; i: number; onClaim: () => void }) {
  const ev = c.liveEvents!, s = TRACK[i]!;
  const state = i < ev.claimed ? 'claimed' : i < stepsReached(ev) ? 'ready' : 'locked';
  return <li className={`le-step ${state}`}>
    <StepIcon s={s} />
    <b>Step {i + 1}</b>
    <small>{state === 'claimed' ? 'Claimed' : state === 'ready' ? 'Ready' : `${n(stepThreshold(i + 1))} BP`}</small>
    <small className="le-step-prize">{stepText(c, s)}</small>
    {state === 'ready' && i === ev.claimed && <button type="button" className="le-primary small" onClick={onClaim}>Claim</button>}
  </li>;
}

export function EventsHub({ company, act }: { company: CompanyState; act: Act }) {
  const tab = useEventsOpen();
  const { clock, now } = useClock();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!tab) return; act(c => c); ref.current?.focus(); const f = (e: KeyboardEvent) => { if (e.key === 'Escape') closeEvents(); }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const ev = company.liveEvents;
  if (!tab || !ev) return null;
  const week = instanceWeek(ev.instance);
  const plan = week !== null ? weekPlan(week) : null;
  const headline = (ev.instance.split('@')[0] || 'shred_week') as HeadlineId;
  const text = EVENT_TEXT[headline];
  const today = dayNumber(clock.day) ?? ev.maxLocalDay;
  const daysLeft = 7 - weekday(today);
  const reached = stepsReached(ev), need = nextNeed(ev), ready = claimable(ev);
  const drill = plan?.flashes.find(f => f.id === 'fire_drill');
  const live = drillLive(ev, clock, now), rain = rainCheckOpen(ev, clock);
  const claimOne = () => act(c => claimStep(c).company, 'milestone');
  const next4 = Array.from({ length: 4 }, (_, k) => Math.min(ev.steps - 4, Math.max(0, ev.claimed - 1)) + k).filter(i => i >= 0 && i < ev.steps);
  // E3b SEAM: the game tab plays the Shredder in Shred Week, else the week's rotation game (the Vending Machine between events).
  const shredWeek = (ev.instance.split('@')[0] || 'shred_week') === 'shred_week';
  const gameLabel = shredWeek ? 'The Shredder' : GAME_TITLE[currentGame(company)];
  return <div className="le-hub" role="dialog" aria-modal="true" aria-label="Events" tabIndex={-1} ref={ref}>
    <header className="le-hub-head">
      <button type="button" className="le-back" onClick={closeEvents}>‹ Back</button>
      <h2>Events</h2>
      <span className="le-pill"><TapeIcon size={15} />{ev.redTape}</span>
    </header>
    <nav className="le-tabs" role="tablist">
      {([['week', 'This week'], ['track', 'Track'], ['shredder', gameLabel]] as const).map(([id, label]) =>
        <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => openEvents(id)}>{label}{id === 'track' && ready > 0 ? <i className="le-dot" aria-label={`${ready} to claim`} /> : null}</button>)}
    </nav>
    <div className="le-hub-body">
      {tab === 'week' && <>
        {plan && <p className="le-season">Season {plan.season} · week {plan.seasonWeek} of 7 · {plan.seasonName}</p>}
        {ev.finale && <section className="le-card finale" aria-label="Last week's finale">
          <h3>{EVENT_TEXT[(ev.finale.instance.split('@')[0] || 'shred_week') as HeadlineId].finale}</h3>
          <p>Last week reached step {ev.finale.steps}. {ev.finale.paidSteps ? `${ev.finale.paidSteps} unclaimed steps were paid for you` : 'Everything was already claimed'}{ev.finale.envelopes ? `, plus ${ev.finale.envelopes} Overtime Envelopes` : ''}.</p>
          <p className="le-dim">{[ev.finale.gold && `+${abbreviate(ev.finale.gold)} gold`, ev.finale.souls && `+${abbreviate(ev.finale.souls)} souls`, ev.finale.gems && `+${ev.finale.gems} gems`, ev.finale.redTape && `+${ev.finale.redTape} Red Tape`, ev.finale.tickets && `+${ev.finale.tickets} Raffle Tickets`, ...ev.finale.crates.map(x => `${x} crate`)].filter(Boolean).join(' · ') || 'Nothing new.'}</p>
          <button type="button" className="le-secondary" onClick={() => act(dismissFinale, 'tap')}>Got it</button>
        </section>}
        <section className="le-card headline">
          <BinIcon size={54} jackpot />
          <div><small className="le-kicker">Headline · {daysLeft} day{daysLeft === 1 ? '' : 's'} left</small><h3>{text.name}</h3><p>{text.tagline}</p></div>
        </section>
        <div className="le-progress">
          <span>Step {reached} of {ev.steps}{need.envelope ? ' · next: Overtime Envelope' : reached < ev.steps ? ` · next: ${stepText(company, TRACK[reached]!)}` : ''}</span>
          <b><BpIcon size={14} />{n(ev.bp)} BP</b>
          <div className="le-bar"><i style={{ width: `${Math.min(100, (ev.bp / Math.max(1, need.target)) * 100)}%` }} /></div>
        </div>
        <ol className="le-steps four">{next4.map(i => <StepTile key={i} c={company} i={i} onClaim={claimOne} />)}</ol>
        {ev.jobs.map((j, i) => { const p = jobProgress(company, ev, j), done = jobDone(company, ev, j); return <section key={`${j.day}:${j.kind}`} className="le-card job">
          <span className="le-job-icon" aria-hidden="true">✓</span>
          <div><b>Today's Job{j.day < today ? ' (waiting)' : ''} · {p} of {j.target}</b><small>{JOB_TEXT[j.kind](j.target)} · 400 BP + 5 Red Tape</small></div>
          {done ? <button type="button" className="le-primary small" onClick={() => act(c => claimJob(c, i), 'milestone')}>Claim</button> : <span className="le-dim">{Math.round((p / j.target) * 100)}%</span>}
        </section>; })}
        {drill && <section className={`le-card drill ${live ? 'live' : ''}`}>
          <span className="le-job-icon" aria-hidden="true">🔔</span>
          <div><b>{FLASH_TEXT.fire_drill.name} · {live ? 'live now' : `${WEEKDAYS[drill.day]} ${hourText(drill.hour)}`}</b><small>{live ? 'Every corner pays ×3 and every sticker drops a stub.' : rain ? 'You missed it: run your own hour before Sunday midnight.' : '1 hour · a Rain Check if you miss it'}</small></div>
          {rain && !live && <button type="button" className="le-secondary small" onClick={() => act(c => startRainCheck(c, clock, Date.now()), 'tap')}>Rain Check</button>}
        </section>}
        <p className="le-dim">Stickers appear only on your newest dungeon's board. The Multiplier spends Red Tape: +20 a day, the tray holds 60.</p>
      </>}
      {tab === 'track' && <>
        <div className="le-progress"><span>Step {reached} of {ev.steps}</span><b><BpIcon size={14} />{n(ev.bp)} BP</b><div className="le-bar"><i style={{ width: `${Math.min(100, (ev.bp / Math.max(1, need.target)) * 100)}%` }} /></div></div>
        <ol className="le-steps">{Array.from({ length: ev.steps }, (_, i) => <StepTile key={i} c={company} i={i} onClaim={claimOne} />)}</ol>
        {reached >= ev.steps && <p className="le-dim">After the last step: an Overtime Envelope every 600 BP ({ev.envelopes} opened).</p>}
        <p className="le-dim">Unclaimed steps are paid at Sunday's finale. Gold grows with your newest dungeon.</p>
      </>}
      {tab === 'shredder' && (shredWeek ? <Shredder company={company} act={act} /> : <GameRoom company={company} act={act} />)}
    </div>
    {tab !== 'shredder' && <footer className="le-foot">
      <span className="le-pill"><TicketIcon size={16} />{ev.tickets} Raffle Ticket{ev.tickets === 1 ? '' : 's'}</span>
      {ready > 0 ? <button type="button" className="le-primary" onClick={() => act(c => claimAll(c).company, 'milestone')}>Claim all ({ready})</button>
        : <button type="button" className="le-primary" onClick={() => openEvents('shredder')}>{gameLabel}</button>}
    </footer>}
  </div>;
}
