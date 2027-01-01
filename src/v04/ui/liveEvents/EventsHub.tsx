/**
 * Live events · the Events hub (doc 72 §5, prototypes events/hub and events/track): This week (the headline, the next
 * steps, Today's Job, the Fire Drill, the finale), the Track (30 steps, Claim all) and the week's mini-game.
 */
import { useEffect, useRef, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { abbreviate } from '../../engine/format';
import {
  EVENT_TEXT, FLASH_TEXT, eventRedTape, eventsHidden, openAfterRaids, TRACK, WEEKDAYS, claimJob, claimWithHooks, claimable, dayNumber, dismissFinale, drillLive, frontierWinGold, frontierWinSouls, hourText, instanceWeek, jobDone, jobProgress, JOB_TEXT,
  nextNeed, rainCheckOpen, startRainCheck, stepThreshold, stepsReached, weekPlan, weekday, type HeadlineId, type Step,
} from '../../engine/liveEvents';
import type { Act } from '../act';
import { BagIcon, BinIcon, BpIcon, TapeIcon, TicketIcon } from './icons';
import { Shredder } from './Shredder';
import { JACKPOT_ART, bannerArt } from './art';
import { closeEvents, eventsFrom, openEvents, useClock, useEventsOpen, type HubTab as TabId } from './store';
import { gameScreen, hubTabs } from './registry';
import './loadPlugins'; // E3b / E3c registrations, when their folders are present
import { FootBar, KitButton, PaperTabs, TitleBar } from '../kit'; // K1's kit (LANGUAGE §6b)
import { useBack } from '../nav';
import { useDrawerHold } from '../paper';
import { useStinger } from '../music'; // E7: the finale stinger
import { eventCue, useEventRoute } from './sound'; // E7's routes and cues (doc 77 §6)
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
    {state === 'ready' && i === ev.claimed && <KitButton variant="outline" onClick={onClaim}>Claim</KitButton>}
  </li>;
}

/** Store-driven hub (the raid strip, the Town launcher and `openEvents()` open it). */
export function EventsHub({ company, act }: { company: CompanyState; act: Act }) {
  const tab = useEventsOpen();
  if (!tab || !company.liveEvents) return null;
  return <EventsScreen company={company} act={act} tab={tab} onTab={t => openEvents(t)} onBack={closeEvents} backLabel={eventsFrom()} />;
}

/** Before the first event: when events open (Monday 2026-12-28, after 10 raids). */
function ComingSoon({ company, onBack, backLabel, embedded }: { company: CompanyState; onBack: () => void; backLabel: string; embedded?: boolean }) {
  const raids = company.counters.raids, gate = openAfterRaids();
  return <div className={`le-hub ${embedded ? 'le-hub--embedded' : ''}`} role={embedded ? 'region' : 'dialog'} aria-modal={embedded ? undefined : true} aria-label="Events">
    {!embedded && <header className="le-hub-head"><TitleBar back={backLabel} onBack={onBack} title="Events" /></header>}
    <div className="le-hub-body">
      <section className="le-card headline"><BinIcon size={54} jackpot /><div><small className="le-kicker">Coming Monday</small><h3>{EVENT_TEXT.shred_week.name}</h3><p>{EVENT_TEXT.shred_week.tagline}</p></div></section>
      <p className="le-dim">{raids < gate ? `Events open after ${gate} raids (${raids} so far). ` : ''}Each week brings one headline event: stickers on your newest dungeon's board, a 30-step track and a mini-game.</p>
    </div>
  </div>;
}

/**
 * The Events screen. Standalone use (the preview menu): `<EventsScreen company act onBack />`. Shows a "Coming Monday"
 * card before the first event.
 */
export function EventsScreen({ company, act, onBack, tab: tabProp, onTab, backLabel = 'Town', embedded = false }: { company: CompanyState; act: Act; onBack: () => void; tab?: string; onTab?: (t: TabId) => void; /** The back button names its destination (Q1-023). */ backLabel?: string;
  /** Inside a host that has its own header and back (the preview menu): no full-screen overlay, no second back (audit P-01). */ embedded?: boolean }) {
  const [own, setOwn] = useState<string>('week');
  const tab = tabProp ?? own;
  const setTab = (t: string) => (onTab ? onTab(t as TabId) : setOwn(t));
  const { clock, now } = useClock();
  const ref = useRef<HTMLDivElement>(null);
  useEventRoute('events'); // E7 (doc 77 §6): the events music
  useStinger(company.liveEvents?.finale ? `finale:${company.liveEvents.finale.instance}` : null, company.liveEvents?.finale ? 'clear' : null);
  useEffect(() => { act(c => c); ref.current?.focus(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useBack(true, onBack); // the one back pattern (nav.ts): Escape and the GO bar's Back close the hub once
  useDrawerHold(true); // audit P-01: an open hub counts as a sheet, so the GO bar's Back is live (and memos wait)
  const ev = company.liveEvents;
  if (!ev?.instance || eventsHidden(company)) return <ComingSoon company={company} onBack={onBack} backLabel={backLabel} embedded={embedded} />;
  const week = instanceWeek(ev.instance);
  const plan = week !== null ? weekPlan(week) : null;
  const headline = (ev.instance.split('@')[0] || 'shred_week') as HeadlineId;
  const text = EVENT_TEXT[headline];
  const today = dayNumber(clock.day) ?? ev.maxLocalDay;
  const daysLeft = 7 - weekday(today);
  const reached = stepsReached(ev), need = nextNeed(ev), ready = claimable(ev);
  const drill = plan?.flashes.find(f => f.id === 'fire_drill');
  const live = drillLive(ev, clock, now), rain = rainCheckOpen(ev, clock);
  const claimOne = () => { act(c => claimWithHooks(c, false, clock, Date.now()), 'milestone'); eventCue('event_milestone', { musicOnly: true }); };
  const game = gameScreen(), gameLabel = (game?.label(company)) ?? 'The Shredder';
  const extra = hubTabs(company);
  const next4 = Array.from({ length: 4 }, (_, k) => Math.min(ev.steps - 4, Math.max(0, ev.claimed - 1)) + k).filter(i => i >= 0 && i < ev.steps);
  return <div className={`le-hub ${embedded ? 'le-hub--embedded' : ''}`} role={embedded ? 'region' : 'dialog'} aria-modal={embedded ? undefined : true} aria-label="Events" tabIndex={-1} ref={ref}>
    <header className="le-hub-head">
      {!embedded && <TitleBar back={backLabel} onBack={onBack} title="Events" />}
      <span className="le-pill le-tape"><TapeIcon size={15} />{eventRedTape(company)} <small>Red Tape</small></span>{/* Q1-023: named, so it never reads as tickets */}
    </header>
    <PaperTabs label="Events" value={tab} onChange={setTab}
      items={[{ id: 'week', label: 'This week' }, { id: 'track', label: 'Track', badge: ready > 0 }, { id: 'shredder', label: gameLabel }, ...extra.map(t => ({ id: t.id, label: t.label }))]} />
    <div className="le-hub-body">
      {tab === 'week' && <>
        {plan && <p className="le-season">Season {plan.season} · week {plan.seasonWeek} of 7 · {plan.seasonName}</p>}
        {ev.finale && <section className="le-card finale" aria-label="Last week's finale">
          <h3>{EVENT_TEXT[(ev.finale.instance.split('@')[0] || 'shred_week') as HeadlineId].finale}</h3>
          <p>Last week reached step {ev.finale.steps}. {ev.finale.paidSteps ? `${ev.finale.paidSteps} unclaimed steps were paid for you` : 'Everything was already claimed'}{ev.finale.envelopes ? `, plus ${ev.finale.envelopes} Overtime Envelopes` : ''}.</p>
          <p className="le-dim">{[ev.finale.gold && `+${abbreviate(ev.finale.gold)} gold`, ev.finale.souls && `+${abbreviate(ev.finale.souls)} souls`, ev.finale.gems && `+${ev.finale.gems} gems`, ev.finale.redTape && `+${ev.finale.redTape} Red Tape`, ev.finale.tickets && `+${ev.finale.tickets} Raffle Tickets`, ...ev.finale.crates.map(x => `${x} crate`)].filter(Boolean).join(' · ') || 'Nothing new.'}</p>
          <KitButton variant="secondary" onClick={() => act(dismissFinale, 'tap')}>Got it</KitButton>
        </section>}
        <section className="le-card headline">
          {bannerArt(headline) ? <img className="le-banner" src={bannerArt(headline)} alt="" aria-hidden="true" /> : <BinIcon size={54} jackpot art={JACKPOT_ART[headline]} />}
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
          {done ? <KitButton variant="outline" onClick={() => act(c => claimJob(c, i), 'milestone')}>Claim</KitButton> : <span className="le-dim">{Math.round((p / j.target) * 100)}%</span>}
        </section>; })}
        {drill && <section className={`le-card drill ${live ? 'live' : ''}`}>
          <span className="le-job-icon" aria-hidden="true">🔔</span>
          <div><b>{FLASH_TEXT.fire_drill.name} · {live ? 'live now' : `${WEEKDAYS[drill.day]} ${hourText(drill.hour)}`}</b><small>{live ? 'Every corner pays ×3 and every sticker drops a stub.' : rain ? 'You missed it: run your own hour before Sunday midnight.' : '1 hour · a Rain Check if you miss it'}</small></div>
          {rain && !live && <KitButton variant="outline" onClick={() => act(c => startRainCheck(c, clock, Date.now()), 'tap')}>Rain Check</KitButton>}
        </section>}
        <p className="le-dim">Stickers appear only on your newest dungeon's board. The Multiplier spends Red Tape: +20 a day, the tray holds 60.</p>
      </>}
      {tab === 'track' && <>
        <div className="le-progress"><span>Step {reached} of {ev.steps}</span><b><BpIcon size={14} />{n(ev.bp)} BP</b><div className="le-bar"><i style={{ width: `${Math.min(100, (ev.bp / Math.max(1, need.target)) * 100)}%` }} /></div></div>
        <ol className="le-steps">{Array.from({ length: ev.steps }, (_, i) => <StepTile key={i} c={company} i={i} onClaim={claimOne} />)}</ol>
        {reached >= ev.steps && <p className="le-dim">After the last step: an Overtime Envelope every 600 BP ({ev.envelopes} opened).</p>}
        <p className="le-dim">Unclaimed steps are paid at Sunday's finale. Gold grows with your newest dungeon.</p>
      </>}
      {tab === 'shredder' && (game && game.label(company) ? game.render(company, act) : <Shredder company={company} act={act} />)}
      {extra.filter(t => t.id === tab).map(t => <div key={t.id}>{t.render(company, act)}</div>)}
    </div>
    {(tab === 'week' || tab === 'track') && <FootBar count={<><TicketIcon size={16} /> {ev.tickets}</>} label={`Raffle Ticket${ev.tickets === 1 ? '' : 's'}`}>
      {ready > 0 ? <KitButton variant="primary" onClick={() => { act(c => claimWithHooks(c, true, clock, Date.now()), 'milestone'); eventCue('event_milestone', { musicOnly: true }); }}>Claim all ({ready})</KitButton>
        : <KitButton variant="primary" sub="1 Raffle Ticket a play" onClick={() => setTab('shredder')}>{gameLabel}</KitButton>}
    </FootBar>}
  </div>;
}
