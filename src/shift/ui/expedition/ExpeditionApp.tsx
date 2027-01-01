/**
 * K1, M2 Expedition shell (docs/103 M2): traveler prep (recruit, job, mastery rank), the trip, and the trip report, in
 * the isolated shift app. The M1 rules hold: no GO; nothing opens on its own (offers are in the slot); every transition
 * saves; a finished trip banks once; Auto rolls and lets fights play but never picks a gift, unless the player turned on
 * "Take the build match" (off by default, docs/103 M2.12); leaving early is a confirmed choice between days.
 * S5's stage, gift and event cards, trip report and build sheet (src/expedition/ui/stage) are wired in; the road is
 * still the placeholder RoadView until H1's road movement lands (S2's Road reads it).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ExpeditionProfile } from '../../../expedition/engine/save';
import type { Phase, TripState } from '../../../expedition/engine/types';
import { expeditionCombat, expeditionCombatPort } from '../../../expedition/combat';
import { DESTINATIONS } from '../../../expedition/engine/content';
import { BattleStage, BuildChip, EventCards, GiftCards, TripReport, fightIntro } from '../../../expedition/ui/stage';
import type { KV, Speed } from '../store';
import { TRIP_FOCUS_DECISION, TRIP_FOCUS_FALLBACK, tripAnnouncement } from './a11y';
import { applyTrip, bankTrip, clearTrip, loadExpeditionProfile, resumeTrip, saveTrip, startTrip, tripStep, tripWaitMs, type TripAction } from './store';
import { JOB_IDS, JOB_TEXT, RECRUITS, mastery, recruitName } from './travelers';
import { RoadView, TravelerCard } from './views';
import './expedition.css';

const kv: KV = typeof window !== 'undefined' ? window.localStorage : { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const POLICY_KEY = 'da:expedition:policy:1'; // the player's Auto policy choice (off by default)

export function ExpeditionApp({ onHome }: { onHome: () => void }) {
  const [profile, setProfile] = useState<ExpeditionProfile>(() => loadExpeditionProfile(kv));
  // The profile as it was before the current trip banked (the report shows the mastery change against it).
  const [before, setBefore] = useState<ExpeditionProfile>(profile);
  const [resumed] = useState(() => resumeTrip(kv));
  const [trip, setTrip] = useState<TripState | null>(resumed.state);
  const [note, setNote] = useState(!!resumed.failed);
  useEffect(() => { if (resumed.failed) clearTrip(kv); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [auto, setAuto] = useState(false);
  const [policy, setPolicy] = useState(() => kv.getItem(POLICY_KEY) === 'build');
  const [speed, setSpeed] = useState<Speed>(1);
  const [confirmLeave, setConfirmLeave] = useState(false);

  const latest = useRef(trip);
  const commit = useCallback((next: TripState) => {
    latest.current = next; setTrip(next); saveTrip(kv, next);
    if (next.phase.t === 'report') { setBefore(loadExpeditionProfile(kv)); setProfile(bankTrip(kv, next)); }
  }, []);
  const act = useCallback((a: TripAction) => {
    const cur = latest.current; if (!cur) return;
    const next = applyTrip(cur, a, expeditionCombatPort);
    if (next !== cur) commit(next);
  }, [commit]);
  // A resumed report banks too (idempotent), so a reload after the last day still pays exactly once.
  useEffect(() => { if (trip?.phase.t === 'report') setProfile(bankTrip(kv, trip)); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The game's own steps (walk, Auto's roll, the policy's pick), after their wait. A fight waits for S5's stage: its
  // Continue (or, under Auto, its own continue after the verdict) applies the fight, so the game never fights behind it.
  const fighting = trip?.phase.t === 'battle';
  const step = trip && !fighting ? tripStep(trip, auto, policy) : null;
  const wait = trip ? tripWaitMs(trip, speed) : 0;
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
    return expeditionCombat.fight(trip.traveler, p.foes, p.seed, trip.gifts, trip.rescues);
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
    });
    return () => window.cancelAnimationFrame(id);
  }, [seq, trip?.phase.t]); // eslint-disable-line react-hooks/exhaustive-deps

  const togglePolicy = () => setPolicy(v => { const next = !v; if (next) kv.setItem(POLICY_KEY, 'build'); else kv.removeItem(POLICY_KEY); return next; });
  const endTrip = () => { clearTrip(kv); latest.current = null; setTrip(null); setAuto(false); };

  if (!trip) return <TravelerPrep profile={profile} note={note ? "Couldn't resume your last trip, so this one starts fresh." : null} onHome={onHome}
    onStart={(recruit, job) => { setNote(false); const r = RECRUITS.find(x => x.id === recruit)!; commit(startTrip(r, job, mastery(profile, r.id, job).rank, `${Date.now().toString(36)}`)); }} />;

  const p = trip.phase;
  const recruit = RECRUITS.find(r => r.id === trip.traveler.id);
  return <main ref={mainRef} className="sh-app ex-app" data-mode="expedition" data-phase={p.t} data-seq={trip.seq}>
    <header className="sh-top"><b>Day {Math.max(1, trip.day)} of {trip.days}</b><span>{trip.earned.gold} Gold · {trip.earned.xp} XP</span>
      {/* The trip is saved every step: Modes leaves it waiting (the picker shows it in progress). */}
      <button type="button" className="sh-link" data-modes onClick={() => { setAuto(false); onHome(); }}>Modes</button></header>
    {/* A fight takes the screen: the stage shows the traveler itself, so the road and card step aside until it ends. */}
    {p.t !== 'report' && !fighting && <RoadView state={trip} />}
    {p.t !== 'report' && !fighting && <div className="ex-travel-row"><TravelerCard state={trip} name={recruit ? recruitName(recruit) : trip.traveler.classId} /><BuildChip trip={trip} /></div>}
    <div className="sh-slot" data-stage={p.t}>
      {p.t === 'travel' && <p className="sh-line" data-travel>Day {p.day}: rolled {p.roll} · {p.kind === 'gift' ? 'a shrine' : p.kind}</p>}
      {p.t === 'offer' && p.offer.kind === 'gift' && <GiftCards options={p.offer.options} owned={trip.gifts} onPick={option => act({ t: 'pick', option })} />}
      {p.t === 'offer' && p.offer.kind === 'event' && <EventCards id={p.offer.id} traveler={trip.traveler} onPick={option => act({ t: 'pick', option })} />}
      {p.t === 'battle' && stagePlan && <BattleStage key={trip.seq} battle={stagePlan.stage} kind={p.kind} title={`Day ${p.day} of ${trip.days}`}
        intro={fightIntro(p, DESTINATIONS[trip.destination]?.bossDays ?? []) ?? undefined} speed={speed} onSpeed={setSpeed} autoContinue={auto} onDone={() => act({ t: 'fight' })} />}
      {p.t === 'ready' && confirmLeave && <div className="ex-confirm" role="group" aria-label="Head home now?">
        <p className="sh-line">Head home now with {trip.earned.gold} Gold and {trip.earned.xp} XP? A trip left early pays no clear reward.</p>
        <div className="sh-controls"><button type="button" className="sh-primary" data-leave-confirm autoFocus onClick={() => act({ t: 'leave' })}>Head home</button>
          <button type="button" className="sh-toggle" data-leave-cancel onClick={() => setConfirmLeave(false)}>Keep going</button></div>
      </div>}
      {p.t === 'report' && <div data-report={p.result}><TripReport state={trip} before={before} onAnother={endTrip} onPrep={endTrip} /></div>}
    </div>
    {p.t !== 'report' && !fighting && <footer className="sh-controls ex-controls">
      <button type="button" className={`sh-toggle${auto ? ' is-on' : ''}`} aria-pressed={auto} onClick={() => setAuto(a => !a)} data-auto>Auto</button>
      <button type="button" className="sh-primary" data-roll disabled={p.t !== 'ready' || auto || confirmLeave} onClick={() => act({ t: 'roll' })}>Roll</button>
      <button type="button" className="sh-toggle" onClick={() => setSpeed(v => (v === 1 ? 2 : 1))} data-speed={speed} aria-label={`Speed ${speed}×`}>{speed}×</button>
      <button type="button" className="sh-toggle" data-leave disabled={p.t !== 'ready' || confirmLeave} onClick={() => { setAuto(false); setConfirmLeave(true); }}>Head home</button>
      <button type="button" className={`sh-toggle ex-policy${policy ? ' is-on' : ''}`} aria-pressed={policy} onClick={togglePolicy} data-policy>Auto takes the build match</button>
    </footer>}
    <p className="sh-log">{trip.log[trip.log.length - 1] ?? ''}</p>
    <p className="sh-sr" role="status" aria-live="polite" data-announce>{said}</p>
  </main>;
}

/** Traveler prep: a recruit and a job, at the mastery rank that recruit has in that job. */
function TravelerPrep({ profile, note, onHome, onStart }: { profile: ExpeditionProfile; note: string | null; onHome: () => void; onStart: (recruit: string, job: string) => void }) {
  const [recruit, setRecruit] = useState(RECRUITS[0]!.id);
  const [job, setJob] = useState(JOB_IDS[0]!);
  const start = useRef<HTMLButtonElement>(null);
  useEffect(() => { const a = document.activeElement; if (!a || a === document.body) start.current?.focus({ preventScroll: true }); }, []);
  return <main className="sh-app sh-prep ex-prep" data-mode="expedition" data-screen="expedition-prep">
    <header className="sh-top"><b>Hero Expedition</b><span>{profile.gold} Gold banked</span></header>
    {note && <p className="sh-line sh-note" role="status" data-resume-note>{note}</p>}
    <p className="sh-line">Thirty days on the road, one roll a day. Guardians wait on days 10, 20 and 30.</p>
    <h2 className="ex-h">Traveler</h2>
    <ul className="sh-picks">{RECRUITS.map(r => <li key={r.id}><button type="button" className={`sh-card${r.id === recruit ? ' is-picked' : ''}`} aria-pressed={r.id === recruit} data-recruit={r.id} onClick={() => setRecruit(r.id)}>
      <b>{recruitName(r)}</b><span>Level {r.level}</span></button></li>)}</ul>
    <h2 className="ex-h">Job</h2>
    <ul className="sh-picks">{JOB_IDS.map(j => { const m = mastery(profile, recruit, j);
      return <li key={j}><button type="button" className={`sh-card${j === job ? ' is-picked' : ''}`} aria-pressed={j === job} data-job={j} onClick={() => setJob(j)}>
        <b>{JOB_TEXT[j]?.name ?? j}</b><span>{JOB_TEXT[j]?.line} · mastery rank {m.rank}{m.need ? '' : ' (mastered)'}</span>
        <span className="sh-hp" aria-hidden="true"><i style={{ width: `${m.need ? Math.round(100 * m.have / m.need) : 100}%` }} /></span>
      </button></li>; })}</ul>
    <footer className="sh-controls"><button ref={start} type="button" className="sh-primary" data-set-out onClick={() => onStart(recruit, job)}>Set out</button>
      <button type="button" className="sh-link" data-modes onClick={onHome}>Modes</button></footer>
  </main>;
}
