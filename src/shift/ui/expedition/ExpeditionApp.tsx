/**
 * K1, M2 Expedition shell (docs/103 M2): traveler prep (recruit, job, mastery rank), the trip, and the trip report, in
 * the isolated shift app. The M1 rules hold: no GO; nothing opens on its own (offers are in the slot); every transition
 * saves; a finished trip banks once; Auto rolls and lets fights play but never picks a gift, unless the player turned on
 * "Take the build match" (off by default, docs/103 M2.12); leaving early is a confirmed choice between days.
 * S2's road (TripRoad) and S5's stage, gift and event cards, trip report and build sheet are wired in. On H1's M2
 * engine: a fork day shows both roads with S2's A/B tags on the road, one free reroll per trip,
 * the profile's gift pool, boss gear in the report, and Auto through the engine's autoStep (it stops at road events).
 */
import { kv } from '../kv';
import { ModeIntroOnce } from '../../../intro';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ExpeditionProfile } from '../../../expedition/engine/save';
import type { Phase, TripState } from '../../../expedition/engine/types';
import { expeditionCombatWith } from '../../../expedition/combat';
import { modsFrom } from '../../../roster/api';
import { travelerFromRoster, travelerMaxHpFrom } from '../../../roster/adapters/expedition';
import type { RosterState } from '../../../roster/engine/types';
import { bankRoster, sharedRoster } from '../wallet';
import { TRIP_REPORT_KEY, keepBefore, keptBefore } from '../reportBefore';
import { busyOf, tripStartBlock } from '../../../world/engine/busy';
import { guildCombatPort } from '../../../guild/combat';
import { DESTINATIONS } from '../../../expedition/engine/content';
import { BattleStage, BuildChip, EventCards, GiftCards, TripReport, fightIntro } from '../../../expedition/ui/stage';
import type { KV, Speed } from '../store';
import { PLAY_KEYS, nextSpeed, usePlay } from '../play';
import { TRIP_FOCUS_DECISION, TRIP_FOCUS_FALLBACK, tripAnnouncement } from './a11y';
import { applyTrip, bankTrip, clearTrip, loadExpeditionProfile, resumeTrip, saveTrip, startTrip, tripStep, tripWaitMs, type TripAction } from './store';
import { JOB_IDS, JOB_TEXT, heroMastery, recruitName } from './travelers';
import { DAY_NAME, TravelerCard } from './views';
import { TripRoad } from '../road/TripRoad';
import { profilePool } from '../../../expedition/engine/save';
import { GIFTS } from '../../../expedition/engine/gifts';
import './expedition.css';

// The shell's one store: localStorage behind H1's newer-save guard (./kv).
const POLICY_KEY = 'da:expedition:policy:1'; // the player's Auto policy choice (off by default)
/** The longest a day waits for the road's die and hop, and a routine fight for its road skirmish (ms at 1×). */
const WALK_SAFETY_MS = 8000, SKIRMISH_SAFETY_MS = 9000;

/** The saved trip's id when it is at its report (the revisit case), else null. */
const readTripForBefore = (): string | null => { const t = resumeTrip(kv).state; return t && t.phase.t === 'report' ? t.tripId : null; };

export function ExpeditionApp({ onHome }: { onHome: () => void }) {
  const [profile, setProfile] = useState<ExpeditionProfile>(() => loadExpeditionProfile(kv));
  // The profile as it was before the current trip banked (the report shows the mastery change against it).
  // Q3 release fix: kept when the report is made, so a revisit shows the same "Rank 0 → 2" (reportBefore.ts).
  const [before, setBefore] = useState<ExpeditionProfile>(() => {
    const r = readTripForBefore(); return (r ? keptBefore<ExpeditionProfile>(kv, TRIP_REPORT_KEY, r) : null) ?? profile;
  });
  // M5: the traveler is a shared-roster hero (level, job mastery, training and gear); the wallet is the roster's.
  const [roster, setRoster] = useState<RosterState>(() => sharedRoster(kv).state);
  const rules = useMemo(() => ({ combat: expeditionCombatWith(modsFrom(roster)), maxHpOf: (id: string) => travelerMaxHpFrom(roster, id) }), [roster]);
  const rulesRef = useRef(rules); rulesRef.current = rules;
  const [resumed] = useState(() => resumeTrip(kv));
  const [trip, setTrip] = useState<TripState | null>(resumed.state);
  const [note, setNote] = useState(!!resumed.failed);
  useEffect(() => { if (resumed.failed) clearTrip(kv); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [auto, setAuto, speed, setSpeed] = usePlay(kv, PLAY_KEYS.expedition); // Q3 M1-4: kept across a reload and Modes
  const [policy, setPolicy] = useState(() => kv.getItem(POLICY_KEY) === 'build');
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [menu, setMenu] = useState(false); // the trip menu (⋯)

  const latest = useRef(trip);
  const commit = useCallback((next: TripState) => {
    latest.current = next; setTrip(next); saveTrip(kv, next);
    if (next.phase.t === 'report') {
      const b = loadExpeditionProfile(kv);
      keepBefore(kv, TRIP_REPORT_KEY, next.tripId, b); setBefore(b);
      setProfile(bankTrip(kv, next)); setRoster(bankRoster(kv, { trip: next }));
    }
  }, []);
  const act = useCallback((a: TripAction) => {
    const cur = latest.current; if (!cur) return;
    const next = applyTrip(cur, a, rulesRef.current.combat, rulesRef.current.maxHpOf(cur.traveler.id));
    if (next !== cur) commit(next);
  }, [commit]);
  // A resumed report banks too (idempotent), so a reload after the last day still pays exactly once.
  useEffect(() => { if (trip?.phase.t === 'report') { setProfile(bankTrip(kv, trip)); setRoster(bankRoster(kv, { trip })); } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The game's own steps (Auto's roll, fork and policy pick), after their wait. The road drives the day: its die and hop
  // play, then onDone('walk') resolves; a routine fight plays on the road and onDone('skirmish') applies it. A safety net
  // does the same if the road never reports (resolve and fight only apply to their own phase, so a late second call
  // changes nothing). An elite or guardian takes the screen: S5's stage, whose Continue applies the fight.
  const fighting = trip?.phase.t === 'battle' && trip.phase.kind !== 'battle';
  const step = trip && !fighting ? tripStep(trip, auto, policy) : null;
  const wait = !trip ? 0 : trip.phase.t === 'travel' ? Math.round(WALK_SAFETY_MS / speed) : trip.phase.t === 'battle' ? Math.round(SKIRMISH_SAFETY_MS / speed) : tripWaitMs(trip, speed);
  const seq = trip?.seq;
  useEffect(() => {
    if (!step) return;
    const t = window.setTimeout(() => act(step), wait);
    return () => window.clearTimeout(t);
  }, [seq, step?.t, wait, act, auto, policy]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (trip?.phase.t !== 'ready') setConfirmLeave(false); }, [seq]); // eslint-disable-line react-hooks/exhaustive-deps
  // The fight the stage plays: the same pure fight the engine applies (same traveler, foes, seed, gifts and rescues).
  const stagePlan = useMemo(() => {
    if (!trip || trip.phase.t !== 'battle') return null;
    const p = trip.phase;
    return rules.combat.fight(trip.traveler, p.foes, p.seed, trip.gifts, trip.rescues);
  }, [seq]); // eslint-disable-line react-hooks/exhaustive-deps

  // Accessibility: one live line says each step once; a decision takes focus; focus never falls to the page.
  const mainRef = useRef<HTMLElement>(null);
  const prevPhase = useRef<Phase['t'] | undefined>(undefined);
  const parked = useRef<HTMLElement | null>(null);
  const [said, setSaid] = useState('');
  useEffect(() => {
    if (!trip) { prevPhase.current = undefined; return; }
    setSaid(tripAnnouncement(trip, prevPhase.current));
    prevPhase.current = trip.phase.t;
    const want = TRIP_FOCUS_DECISION[trip.phase.t];
    const id = window.requestAnimationFrame(() => {
      const main = mainRef.current; if (!main) return;
      const a = document.activeElement as HTMLElement | null;
      const lost = !a || a === document.body || !a.isConnected || !main.contains(a) || a === parked.current;
      const el = (want && main.querySelector<HTMLElement>(want)) || (lost ? TRIP_FOCUS_FALLBACK.map(q => main.querySelector<HTMLElement>(q)).find(Boolean) ?? null : null);
      parked.current = el && !want ? el : null;
      if (el && el !== a) el.focus({ preventScroll: true });
      // Q3 M1-2: a decision's panel comes fully into view above the sticky controls (html's scroll-padding-bottom).
      if (want && el) (el.closest('.sh-offer, .sh-report, section') ?? el).scrollIntoView({ block: 'nearest' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [seq, trip?.phase.t]); // eslint-disable-line react-hooks/exhaustive-deps

  const togglePolicy = () => setPolicy(v => { const next = !v; if (next) kv.setItem(POLICY_KEY, 'build'); else kv.removeItem(POLICY_KEY); return next; });
  const endTrip = () => { clearTrip(kv); latest.current = null; setTrip(null); setAuto(false); };

  if (!trip) return <TravelerPrep profile={profile} roster={roster} note={note ? "Couldn't resume your last trip, so this one starts fresh." : null} onHome={onHome}
    onStart={(heroId, job) => {
      setNote(false); const r = sharedRoster(kv).state; setRoster(r); // the Blacksmith may have changed it since
      const t = travelerFromRoster(r, heroId); if (!t) return;
      const rank = heroMastery(r.heroes.find(h => h.id === heroId)?.mastery[job] ?? 0).rank;
      commit(startTrip(t.traveler, job, rank, `${Date.now().toString(36)}`, profile, travelerMaxHpFrom(r, heroId)));
    }} />;

  const p = trip.phase;
  const recruit = roster.heroes.find(h => h.id === trip.traveler.id);
  return <main ref={mainRef} className="sh-app ex-app" data-mode="expedition" data-phase={p.t} data-seq={trip.seq}>
    <header className="sh-top"><b>Day {p.t === 'ready' ? Math.min(trip.days, trip.day + 1) : Math.max(1, trip.day)} of {trip.days}</b>{/* between days: the day about to be rolled, as the road shows */}<span>{trip.earned.gold} Gold · {trip.earned.xp} XP</span>
      {/* The trip is saved every step: Modes leaves it waiting (the picker shows it in progress). */}
      <button type="button" className="sh-link" data-modes onClick={onHome}>Town</button>
      {/* Q3 M2-1: Head home and the Auto policy live in the trip menu, so the controls are one row. */}
      {p.t !== 'report' && <button type="button" className="ex-menu-btn" aria-haspopup="true" aria-expanded={menu} aria-controls="ex-trip-menu" aria-label="Trip options" data-trip-menu onClick={() => setMenu(m => !m)}>⋯</button>}</header>
    {menu && p.t !== 'report' && <div id="ex-trip-menu" className="ex-menu" role="group" aria-label="Trip options" data-trip-menu-panel>
      <button type="button" className="sh-toggle" data-leave disabled={p.t !== 'ready' || confirmLeave} onClick={() => { setAuto(false); setConfirmLeave(true); setMenu(false); }}>Head home now…</button>
      <button type="button" className={`sh-toggle ex-policy${policy ? ' is-on' : ''}`} aria-pressed={policy} onClick={togglePolicy} data-policy>Auto takes the build match</button>
    </div>}
    {/* A fight takes the screen: the stage shows the traveler itself, so the road and card step aside until it ends. */}
    {p.t !== 'report' && !fighting && <div className="ex-road-box"><TripRoad state={trip} speed={speed} skirmish={p.t === 'battle' ? stagePlan?.stage ?? null : null}
      onChoose={branch => act({ t: 'choose', branch })} onDone={what => act(what === 'walk' ? { t: 'resolve' } : { t: 'fight' })} /></div>}
    {p.t !== 'report' && !fighting && <div className="ex-travel-row"><TravelerCard state={trip} name={recruit ? recruitName(recruit) : trip.traveler.classId} /><BuildChip trip={trip} /></div>}
    <div className="sh-slot" data-stage={p.t}>
      {p.t === 'travel' && <p className="sh-line" data-travel>Day {p.day}: rolled {p.roll} · {DAY_NAME[p.kind]}</p>}
      {/* A fork: S2's road draws both landings with A/B tags (a player's choice; Auto takes the engine's pick). */}
      {p.t === 'fork' && <p className="sh-line" data-fork-hint>Day {p.day}: rolled {p.roll} · tap road A or B on the road</p>}
      {p.t === 'offer' && p.offer.kind === 'gift' && <GiftCards options={p.offer.options} owned={trip.gifts} onPick={option => act({ t: 'pick', option })} rerollsLeft={trip.rerolls ?? 0} onReroll={() => act({ t: 'reroll' })} />}
      {p.t === 'offer' && p.offer.kind === 'event' && <EventCards id={p.offer.id} traveler={trip.traveler} onPick={option => act({ t: 'pick', option })} />}
      {p.t === 'battle' && stagePlan && <BattleStage key={trip.seq} battle={stagePlan.stage} kind={p.kind} title={`Day ${p.day} of ${trip.days}`}
        intro={fightIntro(p, DESTINATIONS[trip.destination]?.bossDays ?? []) ?? undefined} speed={speed} onSpeed={setSpeed} autoContinue={auto} onDone={() => act({ t: 'fight' })} />}
      {p.t === 'ready' && confirmLeave && <div className="ex-confirm" role="group" aria-label="Head home now?">
        <p className="sh-line">Head home now with {trip.earned.gold} Gold and {trip.earned.xp} XP? A trip left early pays no clear reward.</p>
        <div className="sh-controls"><button type="button" className="sh-primary" data-leave-confirm autoFocus onClick={() => act({ t: 'leave' })}>Head home</button>
          <button type="button" className="sh-toggle" data-leave-cancel onClick={() => setConfirmLeave(false)}>Keep going</button></div>
      </div>}
      {p.t === 'report' && <TripReport state={trip} before={before} onAnother={endTrip} onPrep={endTrip} />}
    </div>
    {p.t !== 'report' && !fighting && <footer className="sh-controls">
      <button type="button" className={`sh-toggle${auto ? ' is-on' : ''}`} aria-pressed={auto} onClick={() => setAuto(a => !a)} data-auto>Auto</button>
      <button type="button" className="sh-primary" data-roll disabled={p.t !== 'ready' || auto || confirmLeave} onClick={() => act({ t: 'roll' })}>Roll</button>
      <button type="button" className="sh-toggle" onClick={() => setSpeed(nextSpeed)} data-speed={speed} aria-label={`Speed ${speed}×`}>{speed}×</button>
    </footer>}
    {p.t !== 'report' && <p className="sh-log">{trip.log[trip.log.length - 1] ?? ''}</p>}{/* M8: the report says it already */}
    <p className="sh-sr" role="status" aria-live="polite" data-announce>{said}</p>
  </main>;
}

/** Traveler prep: a recruit and a job, at the mastery rank that recruit has in that job. */
function TravelerPrep({ profile, roster, note, onHome, onStart }: { profile: ExpeditionProfile; roster: RosterState; note: string | null; onHome: () => void; onStart: (hero: string, job: string) => void }) {
  const heroes = roster.heroes;
  // L-18 (H1's busyOf): a hero on a Guild sortie is shown away, with when they are back, and can't be chosen.
  const [busy, setBusy] = useState(() => busyOf(kv, Date.now(), { guildPort: guildCombatPort }));
  useEffect(() => { const id = window.setInterval(() => setBusy(busyOf(kv, Date.now(), { guildPort: guildCombatPort })), 15_000); return () => window.clearInterval(id); }, []);
  const blockOf = (id: string) => tripStartBlock(busy, id);
  const [recruit, setRecruit] = useState(() => (heroes.find(h => !tripStartBlock(busy, h.id)) ?? heroes[0])?.id ?? '');
  const hero = heroes.find(h => h.id === recruit);
  // M8: the traveler sets out in their own job unless the player changes it; the four jobs open on "Change job".
  const [job, setJob] = useState(() => heroes.find(h => h.id === recruit)?.job ?? JOB_IDS[0]!);
  const [choosing, setChoosing] = useState(false);
  const pickHero = (id: string) => { setRecruit(id); setJob(heroes.find(h => h.id === id)?.job ?? JOB_IDS[0]!); setChoosing(false); };
  const start = useRef<HTMLButtonElement>(null);
  useEffect(() => { const a = document.activeElement; if (!a || a === document.body) start.current?.focus({ preventScroll: true }); }, []);
  const jobCard = (j: string, asButton: boolean) => { const m = heroMastery(hero?.mastery[j] ?? 0);
    const body = <><b>{JOB_TEXT[j]?.name ?? j}</b><span>{JOB_TEXT[j]?.line} · mastery rank {m.rank}{m.need ? '' : ' (mastered)'}</span>
      <span className="sh-hp" aria-hidden="true"><i style={{ width: `${m.need ? Math.round(100 * m.have / m.need) : 100}%` }} /></span></>;
    return asButton ? <button type="button" className={`sh-card${j === job ? ' is-picked' : ''}`} aria-pressed={j === job} data-job={j} onClick={() => { setJob(j); setChoosing(false); }}>{body}</button>
      : <div className="sh-card is-picked" data-job-current={j}>{body}</div>; };
  return <main className="sh-app sh-prep ex-prep" data-mode="expedition" data-screen="expedition-prep">
    <header className="sh-top"><b>Hero Expedition</b><span data-wallet>{roster.gold} Gold banked</span></header>
    <ModeIntroOnce mode="expedition" storage={kv} />{/* S5: a short card on the mode's first entry only */}
    {note && <p className="sh-line sh-note" role="status" data-resume-note>{note}</p>}
    <p className="sh-line">Thirty days on the road, one roll a day; guardians on days 10, 20 and 30. <span data-gift-pool>Gifts unlocked: {profilePool(profile).length} of {Object.keys(GIFTS).length}.</span></p>
    <h2 className="ex-h">Traveler</h2>
    <ul className="sh-picks ex-heroes">{heroes.map(r => { const away = blockOf(r.id);
      return <li key={r.id}><button type="button" className={`sh-card${r.id === recruit ? ' is-picked' : ''}${away ? ' is-away' : ''}`} aria-pressed={r.id === recruit} aria-disabled={away ? true : undefined} data-recruit={r.id} data-away={away ? '' : undefined} onClick={() => { if (!away) pickHero(r.id); }}>
        <b>{recruitName(r)}</b><span>{away ? away.replace(/\.$/, '') : `Level ${r.level} · ${JOB_TEXT[r.job]?.name ?? r.job}`}</span></button></li>; })}</ul>
    <h2 className="ex-h">Job</h2>
    {choosing ? <ul className="sh-picks">{JOB_IDS.map(j => <li key={j}>{jobCard(j, true)}</li>)}</ul>
      : <>{jobCard(job, false)}<button type="button" className="sh-link ex-change" data-change-job aria-expanded={false} onClick={() => setChoosing(true)}>Change job</button></>}
    <footer className="sh-controls"><button ref={start} type="button" className="sh-primary" data-set-out disabled={!hero || !!blockOf(recruit)} onClick={() => { if (!tripStartBlock(busyOf(kv, Date.now(), { guildPort: guildCombatPort }), recruit)) onStart(recruit, job); }}>Set out</button>
      <button type="button" className="sh-link" data-modes onClick={onHome}>Town</button></footer>
  </main>;
}
