// v0.10 battle controls (docs/40_BATTLE_CONTROLS.md): stance chips (Manage and the battle intro), the battle intro
// strip with the Red Tape complaint, and Workplace Incident cards (the v0.8 board event card, reused).
import { useEffect, useMemo, useState } from 'react';
import type { CompanyState } from '../engine/company';
import type { BattleEvent } from '../engine/battle';
import { INCIDENTS, INCIDENT_TEXT, RED_TAPE_STUN, STANCE_CHIP, STANCE_TEXT, isIncidentId, type IncidentId, type StanceId } from '../engine/battleControls';
import { battleStance, battleStanceOptions, chooseBattleStance, recommendedStance, redTapeStunTarget, serveRedTapeComplaint } from '../engine/raid';
import { setStance, stanceAt, stanceOptions, stancesOpen } from '../engine/stances';
import { dungeonOf, type Post } from '../engine/dungeon';
import type { Act } from './act';
import { EventArt } from './events/EventLayer';
import type { EventCard, EventIcon, EventTone } from './events/eventCards';
import { RedTapeIcon } from './RedTape';
import { v1ArtUrl } from './art05';
import { Preview } from './Unlocks';
import { isUnlocked } from '../engine/unlocks';
import { announce } from './a11y/announce'; // v1.0 W5 R-087
import './events/events.css';
import './v10-battle.css';

/** A radio group of 44 px stance chips. */
export function StanceChips({ options, value, onChoose, label = 'Battle stance', disabled = false, recommended = null }: { options: readonly StanceId[]; value: StanceId; onChoose: (s: StanceId) => void; label?: string; disabled?: boolean; /** v0.10 R-039: tag this chip "Recommended" */ recommended?: StanceId | null }) {
  return <div className="v10-stance-chips" role="radiogroup" aria-label={label}>
    {options.map(id => <button key={id} type="button" role="radio" aria-checked={id === value} className="v10-stance-chip" data-stance={id} disabled={disabled}
      data-recommended={id === recommended ? '' : undefined} aria-description={id === recommended ? 'Recommended for this fight' : undefined}
      title={`${STANCE_TEXT[id].name}: ${STANCE_TEXT[id].line}${id === recommended ? ' (recommended for this fight)' : ''}`} onClick={() => id !== value && onChoose(id)}>{STANCE_CHIP[id]}{id === recommended && <small className="v10-stance-rec">Recommended</small>}</button>)}
  </div>;
}

/**
 * Manage / StaffPicker: the post's stance (nothing until stances open after Dungeon 3). v0.9.2 R-051: with "Show all
 * features" on before then, the row is a locked preview (visible, inert) and the engine still refuses a change.
 */
export function StanceRow({ company, act, n, post }: { company: CompanyState; act: Act; n: number; post: Post }) {
  if (!isUnlocked(company, 'stances')) return null;
  const value = stanceAt(dungeonOf(company, n), post);
  const open = stancesOpen(company);
  return <Preview company={company} id="stances"><section className="v10-stance-row" aria-label="Battle stance">
    <span className="v6-label">Battle stance</span>
    <StanceChips options={stanceOptions(post)} value={value} disabled={!open} onChoose={s => { if (open) act(c => setStance(c, n, post, s), 'tap'); }} />
    <small className="v10-stance-line"><b>{STANCE_TEXT[value].name}.</b> {STANCE_TEXT[value].line}</small>
  </section></Preview>;
}

/** How long the intro waits before the fight starts by itself (ms), unless the player has touched it. */
export const introWaitMs = (speed: number) => Math.max(1200, Math.round(2600 / Math.max(1, speed)));

/**
 * The battle intro strip: this post's stance (changing it re-runs the fight before it plays) and, playing by hand with a
 * token, the Red Tape complaint. `onFight` starts the playback (which locks both). Autopilot never spends Red Tape.
 */
export function BattleIntro({ company, act, manual, onFight, speed = 1, hold = false }: { company: CompanyState; act: Act; manual: boolean; onFight: () => void; speed?: number; /** a drawer or sheet is open: the countdown waits */ hold?: boolean }) {
  const options = battleStanceOptions(company);
  // v0.10 R-039: the matchup's recommended stance, re-simulated on scratch seeds once per waiting fight.
  const battle = company.raid?.battle;
  const recommended = useMemo(() => (options.length ? recommendedStance(company) : null), [battle?.events.length, company.raid?.seed, company.raid?.turn, company.raid?.gatesDone, options.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const target = manual ? redTapeStunTarget(company) : null;
  const served = company.raid?.tapeStun ? company.raid.heroes.find(h => h.id === company.raid!.tapeStun)?.name : null;
  const [touched, setTouched] = useState(false);
  const wait = introWaitMs(speed);
  useEffect(() => {
    if (touched || hold) return;
    const t = window.setTimeout(onFight, wait);
    return () => window.clearTimeout(t);
  }, [touched, hold, wait, onFight]);
  const name = (id: string) => company.raid?.heroes.find(h => h.id === id)?.name ?? 'the strongest hero';
  return <div className="v10-battle-intro" role="group" aria-label="Before the fight">
    {options.length > 0 && <StanceChips label="Stance for this fight" options={options} value={battleStance(company)} recommended={recommended} onChoose={s => { setTouched(true); act(c => chooseBattleStance(c, s), 'tap'); }} />}
    <div className="v10-intro-actions">
      {target && <button type="button" className="v10-tape-btn" onClick={() => { setTouched(true); act(serveRedTapeComplaint, 'card'); }}>
        <RedTapeIcon url={v1ArtUrl('red_tape_complaint') ?? undefined} /><span>Red Tape complaint <small>Stun {name(target)} for {RED_TAPE_STUN.turns} turn ({RED_TAPE_STUN.cost} token)</small></span></button>}
      {served && <small className="v10-tape-served"><RedTapeIcon /> Complaint served: {served} sits out turn 1.</small>}
      <button type="button" className="v4-primary v10-fight-btn" onClick={onFight}>Fight ›{!touched && !hold && <i className="v10-intro-timer" style={{ animationDuration: `${wait}ms` }} aria-hidden="true" />}</button>
    </div>
  </div>;
}

// ---------- Workplace Incident cards ----------
const TONE: Record<string, EventTone> = { crew: 'good', heroes: 'bad', none: 'info' };
const FX_FOR: Partial<Record<string, string>> = { coffee_break: 'heal_sparkle', team_building: 'heal_sparkle', audit: 'crit_burst', performance_review: 'crit_burst', double_shift: 'hit_spark' };
/**
 * v1.0 polish (docs/48 B5 pending): each incident shows the closest existing paper-kit art instead of the memo tile, until
 * ChatGPT's incident emblems arrive: the fire bell, a mug, the crew, the Red Tape bow (a complaint), the winged clock, the
 * exit door, the ledger, the laurel, a spark (the lights), the die (party games).
 */
const INCIDENT_STAND_IN: Record<IncidentId, EventIcon> = {
  fire_drill: { type: 'ui', id: 'alert' }, coffee_break: { type: 'ui', id: 'tavern' }, team_building: { type: 'ui', id: 'crew' },
  hr_complaint: { type: 'emblem', id: 'red_tape' }, double_shift: { type: 'ui', id: 'hustle' }, walkout: { type: 'ui', id: 'leave' },
  audit: { type: 'ui', id: 'handbook' }, performance_review: { type: 'ui', id: 'promotion' }, power_cut: { type: 'ui', id: 'crit' },
  mandatory_fun: { type: 'ui', id: 'roll' },
};
/** Doc 48 B5 (PR #40): each incident's own emblem, with the stand-in above as its fallback. */
export const INCIDENT_ICON = Object.fromEntries(Object.entries(INCIDENT_STAND_IN).map(([id, fallback]) => [id, { type: 'incident', id, fallback }])) as Record<IncidentId, EventIcon>;
/** The event card for an incident event: a warning a turn ahead (neutral, "Next turn"), then the incident itself. */
export function incidentCard(e: BattleEvent): EventCard | null {
  const id = e.incident;
  if (!isIncidentId(id)) return null;
  const text = INCIDENT_TEXT[id];
  const icon = INCIDENT_ICON[id];
  if (e.phase === 'warn') return { key: `inc:${e.i}`, tone: 'info', icon, headline: text.name, why: text.warn, stamp: 'Next turn', tile: null };
  return { key: `inc:${e.i}`, tone: TONE[INCIDENTS[id].side]!, icon, ...(FX_FOR[id] ? { fx: { id: FX_FOR[id]! } } : {}), headline: `${text.name}!`, why: text.why, tile: null };
}
export function IncidentCard({ event, ms }: { event: BattleEvent; ms: number }) {
  const card = incidentCard(event);
  useEffect(() => { if (card) announce(`${card.headline} ${card.why}`); }, [card?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!card) return null;
  return <div key={card.key} className={`event-card event-card--${card.tone} v10-incident ${event.phase === 'warn' ? 'v10-incident--warn' : ''}`}
    data-incident={event.incident} style={{ ['--event-ms' as string]: `${ms}ms` }}>
    <EventArt card={card} ms={ms} />
    <span className="event-text"><b className="event-headline">{card.headline}</b><small className="event-why">{card.why}</small></span>
    {card.stamp && <span className="event-stamp">{card.stamp}</span>}
    <i className="event-timer" aria-hidden="true" />
  </div>;
}
/** How long an incident card stays up (ms): longer than a beat, shorter at 2× and 4×. */
export const incidentMs = (speed: number) => Math.max(900, Math.round(2400 / Math.max(1, speed)));
