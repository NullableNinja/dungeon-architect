/**
 * K1, M1 shell (docs/99): one Defense shift, end to end. A store over the engine's pure functions (store.ts):
 * - the shift saves after every transition (SHIFT_KEY) and resumes exactly where it was;
 * - a finished shift is banked once (settle into PROFILE_KEY), then the player starts the next from the prep screen;
 * - controls: Roll, Auto (pauses at a fork, an offer and the report) and speed 1×/2× (waits only, never the sequence).
 * Screens: prep (commander + 2 companions at their banked levels), the shift, and the dev-only Test Lab (?lab).
 * No GO button, and nothing opens on its own: each phase owns the one stage slot.
 */
import { kv } from './kv';
import { ModeIntroOnce } from '../../intro';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ShiftProfile } from '../engine/save';
import type { Phase, ShiftState } from '../engine/types';
import { currentCombat } from './combat';
import { shiftCombatWith } from '../combat';
import { BattleStage, OfferCards, ShiftReport } from './stage';
import { SCENARIOS } from './lab';
import { starter } from './roster';
import { crewName, setCrewTitles } from './names';
import { SHIFT_REPORT_KEY, keepBefore, keptBefore } from './reportBefore';
import { bankRoster, sharedRoster } from './wallet';
import { modsFrom } from '../../roster/api';
import { crewFromRoster } from '../../roster/adapters/shift';
import { xpFor } from '../../roster/engine/roster';
import type { RosterState } from '../../roster/engine/types';
import { apply, bank, clearShift, gameStep, loadProfile, resumeShift, saveShift, startShift, waitMs, type Action, type KV, type Speed } from './store';
import { CrewStrip, GateNote } from './views';
import { Board } from './board/Board';
import { threatChoices, withThreat } from '../engine/shift';
import { announcement, FOCUS_DECISION, FOCUS_FALLBACK } from './a11y';
import { PLAY_KEYS, nextSpeed, usePlay } from './play';
import './shift.css';

/** The longest a landing waits for the board's die and hops before resolving anyway (ms at 1×). */
const LANDED_SAFETY_MS = 8000;
/** The longest a raid waits for the board's skirmish before fighting anyway (ms at 1×). */
const RAID_SAFETY_MS = 9000;

// The shell's one store: localStorage behind H1's newer-save guard (./kv).
const labAllowed = (): boolean => import.meta.env.DEV && typeof location !== 'undefined' && new URLSearchParams(location.search).has('lab');

export function App({ onHome }: { onHome?: () => void } = {}) {
  const [profile, setProfile] = useState<ShiftProfile>(() => loadProfile(kv));
  // M5: the crew is the shared roster's monsters (their levels, training, forms and gear); the wallet is the roster's.
  const [roster, setRoster] = useState<RosterState>(() => sharedRoster(kv).state);
  const mods = useMemo(() => modsFrom(roster), [roster]);
  setCrewTitles(roster.monsters); // M8: one name for each monster on every Defense screen (the roster's title)
  const modsRef = useRef(mods); modsRef.current = mods;
  // A save that can't be resumed opens prep with a one-line note (and is cleared below), never a crash.
  const [resumed] = useState(() => resumeShift(kv));
  const [shift, setShift] = useState<ShiftState | null>(resumed.state);
  const [resumeNote, setResumeNote] = useState(!!resumed.failure);
  useEffect(() => { if (resumed.failure) clearShift(kv); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [lab, setLab] = useState(labAllowed);
  const [auto, setAuto, speed, setSpeed] = usePlay(kv, PLAY_KEYS.defense); // Q3 M1-4: kept across a reload and Modes
  // The profile as it was before the current shift banked (the report shows level-ups against it).
  // Q3 release fix: kept when the report is made, so a revisit shows the same level-ups (reportBefore.ts).
  const [before, setBefore] = useState<ShiftProfile>(() => (resumed.state?.phase.t === 'report' ? keptBefore<ShiftProfile>(kv, SHIFT_REPORT_KEY, resumed.state.shiftId) : null) ?? profile);
  // Accessibility (K1): one live line says each step once; a decision takes focus, and focus never falls to the page.
  const mainRef = useRef<HTMLElement>(null);
  const prevPhase = useRef<Phase['t'] | undefined>(undefined);
  const parked = useRef<HTMLElement | null>(null); // where focus was moved only because its control went away
  const [said, setSaid] = useState('');

  // Every transition saves; a finished shift banks once. `latest` is the shift as of the last transition, so a second tap
  // before the next paint applies to the new state (and an action that no longer fits its phase changes nothing).
  const latest = useRef(shift);
  const commit = useCallback((next: ShiftState) => {
    latest.current = next; setShift(next); saveShift(kv, next);
    if (next.phase.t === 'report') {
      const b = levelsBefore(loadProfile(kv), sharedRoster(kv).state, next);
      keepBefore(kv, SHIFT_REPORT_KEY, next.shiftId, b); setBefore(b);
      setProfile(bank(kv, next)); setRoster(bankRoster(kv, { shift: next }));
    }
  }, []);
  const act = useCallback((a: Action) => {
    const cur = latest.current; if (!cur) return;
    const next = apply(cur, a, currentCombat(modsRef.current));
    if (next !== cur) commit(next);
  }, [commit]);
  // A resumed report banks too (idempotent), so a reload after the last fight still pays exactly once.
  useEffect(() => { if (shift?.phase.t === 'report') { setProfile(bank(kv, shift)); setRoster(bankRoster(kv, { shift })); } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The game's own steps (resolve after the hops, fight after the stage, Auto's roll), after their wait.
  // A battle waits for its stage (the stage's Continue applies the fight), so the game never fights behind the player.
  // The board drives a landing: its die and hops play, then onDone('move') resolves. A safety net resolves anyway if
  // the board never reports (resolve only applies to a landed phase, so a late second call changes nothing).
  // An invasion waits for its stage's Continue. A raid plays on the board and fights on onDone('skirmish'), with the
  // same kind of safety net (fight only applies to a battle phase, so a late second call changes nothing).
  const invading = shift?.phase.t === 'battle' && shift.phase.kind === 'invasion';
  const step = shift && !invading ? gameStep(shift, auto) : null;
  const wait = !shift ? 0 : shift.phase.t === 'landed' ? Math.round(LANDED_SAFETY_MS / speed)
    : shift.phase.t === 'battle' ? Math.round(RAID_SAFETY_MS / speed) : waitMs(shift, speed);
  const seq = shift?.seq;
  useEffect(() => {
    if (!step) return;
    const t = window.setTimeout(() => act(step), wait);
    return () => window.clearTimeout(t);
  }, [seq, step?.t, wait, act]); // eslint-disable-line react-hooks/exhaustive-deps

  // The battle the stage plays: the same pure fight the engine will apply (same crew, seed, mutations and traps).
  const stagePlan = useMemo(() => {
    if (!shift || shift.phase.t !== 'battle') return null;
    const ph = shift.phase;
    return shiftCombatWith(mods).fight(shift.crew.filter(c => !c.down), ph.enemies, ph.seed, shift.mutations, shift.trapCharges);
  }, [seq]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!shift) { prevPhase.current = undefined; return; }
    setSaid(announcement(shift, prevPhase.current));
    prevPhase.current = shift.phase.t;
    const want = FOCUS_DECISION[shift.phase.t];
    const id = window.requestAnimationFrame(() => {
      const main = mainRef.current; if (!main) return;
      const a = document.activeElement as HTMLElement | null;
      // Lost: nothing focused, or still where it was parked (so Roll gets it back once it is enabled again).
      const lost = !a || a === document.body || !a.isConnected || !main.contains(a) || a === parked.current;
      const el = (want && main.querySelector<HTMLElement>(want)) || (lost ? FOCUS_FALLBACK.map(q => main.querySelector<HTMLElement>(q)).find(Boolean) ?? null : null);
      parked.current = el && !want ? el : null;
      if (el && el !== a) el.focus({ preventScroll: true });
      // Q3 M1-2: a decision's panel comes fully into view above the sticky controls (html's scroll-padding-bottom).
      if (want && el) (el.closest('.sh-offer, .sh-report, section') ?? el).scrollIntoView({ block: 'nearest' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [seq, shift?.phase.t]); // eslint-disable-line react-hooks/exhaustive-deps

  if (lab) return <LabScreen onPick={s => { commit(s); setLab(false); }} onClose={() => setLab(false)} />;
  if (!shift) return <PrepScreen profile={profile} roster={roster} onHome={onHome} note={resumeNote ? "Couldn't resume your last shift, so this one starts fresh." : null} onStart={(ids, threat) => {
    setResumeNote(false); const r = sharedRoster(kv).state; setRoster(r); // the Blacksmith may have changed it since
    commit(startShift(crewFromRoster(r, ids), `${Date.now().toString(36)}`, withThreat(profile, threat)));
  }} />;
  const p = shift.phase;
  return <main ref={mainRef} className="sh-app" data-phase={p.t} data-seq={shift.seq}>
    <header className="sh-top">
      <b>Lap {Math.min(shift.lap + 1, 5)} of 5{shift.threat ? ` · Threat ${shift.threat}` : ''}</b><span>{shift.earned.gold} Gold · {shift.earned.ore} ore</span>
      {onHome && <button type="button" className="sh-link" data-modes onClick={onHome}>Town</button>}
    </header>
    {/* A fight takes the screen: the stage shows the crew itself, so the board and strip step aside until it ends. */}
    {!invading && p.t !== 'report' && <Board state={shift} speed={speed} skirmish={p.t === 'battle' && p.kind === 'raid' ? stagePlan?.stage ?? null : null}
      onChoose={branch => act({ t: 'choose', branch })} onDone={what => { if (what === 'move') act({ t: 'resolve' }); else if (what === 'skirmish') act({ t: 'fight' }); }} />}
    {!invading && p.t !== 'report' && <CrewStrip crew={shift.crew} />}
    <div className="sh-slot" data-stage={p.t}>
      {p.t === 'fork' && <p className="sh-line" data-fork-hint>Rolled {p.roll} · {p.stepsLeft} step{p.stepsLeft === 1 ? '' : 's'} left: tap path A or B on the board</p>}
      {p.t === 'offer' && <OfferCards offer={p.offer} crew={shift.crew} onPick={option => act({ t: 'pick', option })} />}
      {invading && stagePlan && <BattleStage key={shift.seq} battle={stagePlan.stage} kind="invasion" title={`Invasion · lap ${shift.lap + 1} of 5`} speed={speed} onSpeed={setSpeed} autoContinue={auto} onDone={() => act({ t: 'fight' })} />}
      {p.t === 'battle' && p.kind === 'raid' && <p className="sh-line" data-raid-line>Raid: {p.enemies.length} raider{p.enemies.length === 1 ? '' : 's'} on the board</p>}
      {p.t === 'landed' && <p className="sh-line">Rolled {p.roll} · moving {p.path.length}</p>}
      {p.t === 'ready' && <GateNote state={shift} />}
      {p.t === 'report' && <div data-report={p.won ? 'won' : 'lost'}><ShiftReport state={shift} before={before} onAnother={() => { clearShift(kv); latest.current = null; setShift(null); setAuto(false); }} onPrep={() => { clearShift(kv); latest.current = null; setShift(null); setAuto(false); }} /></div>}
    </div>
    {p.t !== 'report' && !invading && <footer className="sh-controls">
      <button type="button" className={`sh-toggle${auto ? ' is-on' : ''}`} aria-pressed={auto} onClick={() => setAuto(a => !a)} data-auto>Auto</button>
      <button type="button" className="sh-primary" data-roll disabled={p.t !== 'ready' || auto} onClick={() => act({ t: 'roll' })}>Roll</button>
      <button type="button" className="sh-toggle" onClick={() => setSpeed(nextSpeed)} data-speed={speed} aria-label={`Speed ${speed}×`}>{speed}×</button>
    </footer>}
    {p.t !== 'report' && <p className="sh-log">{shift.log[shift.log.length - 1] ?? ''}</p>}{/* M8: the report says it already */}
    <p className="sh-sr" role="status" aria-live="polite" data-announce>{said}</p>
  </main>;
}

/** The report's level-ups read the crew's roster XP before this shift banked (the roster's curve is the shift's). */
function levelsBefore(p: ShiftProfile, r: RosterState, s: ShiftState): ShiftProfile {
  const xp: Record<string, number> = {};
  for (const c of s.crew) { const m = r.monsters.find(x => x.id === c.id); if (m && !c.temp) xp[c.kind] = m.xp; }
  return { ...p, xp };
}

/** Prep: a commander and two companions from the roster's monsters, each at its roster level. */
function PrepScreen({ profile, roster, note = null, onHome, onStart }: { profile: ShiftProfile; roster: RosterState; note?: string | null; onHome?: () => void; onStart: (ids: string[], threat: number) => void }) {
  const monsters = roster.monsters;
  const [picked, setPicked] = useState<string[]>(() => monsters.slice(0, 3).map(m => m.id));
  const toggle = (id: string) => setPicked(cur => cur.includes(id) ? cur.filter(k => k !== id) : cur.length < 3 ? [...cur, id] : cur);
  const lead = (id: string) => setPicked(cur => [id, ...cur.filter(k => k !== id)]);
  const need = Math.min(3, monsters.length);
  // L-01 (docs/103): any threat reached so far; the highest by default. Each threat adds a level to the invaders and
  // raiders and 20% to treasure and the clear.
  const threats = threatChoices(profile);
  const [threat, setThreat] = useState(threats[threats.length - 1] ?? 0);
  // Back from a report (or on open): the keyboard starts on Start, the crew already chosen.
  const start = useRef<HTMLButtonElement>(null);
  useEffect(() => { const a = document.activeElement; if (!a || a === document.body) start.current?.focus({ preventScroll: true }); }, []);
  return <main className="sh-app sh-prep" data-screen="prep">
    <header className="sh-top"><b>Choose your crew</b><span data-wallet>{roster.gold} Gold banked</span></header>
    <ModeIntroOnce mode="defense" storage={kv} />{/* S5: a short card on the mode's first entry only */}
    {note && <p className="sh-line sh-note" role="status" data-resume-note>{note}</p>}
    <p className="sh-line">A commander and two companions from your roster. Tap to choose; the first chosen leads.</p>
    <section className="sh-threat" aria-labelledby="sh-threat-h" data-threat-pick>
      <h2 id="sh-threat-h" className="sh-threat-h">Threat {threat}</h2>
      <p className="sh-line">{threats.length > 1 ? `Invaders +${threat} level${threat === 1 ? '' : 's'}, treasure and the clear +${threat * 20}%. Clear a shift to raise the highest.` : 'Clear a shift to unlock threat 1: tougher invaders, bigger rewards.'}</p>
      {threats.length > 1 && <div className="sh-threat-row" role="group" aria-label="Threat level">{threats.map(t => <button key={t} type="button" className={`sh-toggle${t === threat ? ' is-on' : ''}`} aria-pressed={t === threat} data-threat={t} onClick={() => setThreat(t)}>{t}</button>)}</div>}
    </section>
    <ul className="sh-picks">{monsters.map(m => { const i = picked.indexOf(m.id); const floor = xpFor(m.level), ceil = xpFor(m.level + 1);
      return <li key={m.id}><button type="button" className={`sh-card${i >= 0 ? ' is-picked' : ''}`} aria-pressed={i >= 0} data-monster={m.id} data-kind={m.kind} onClick={() => toggle(m.id)} onDoubleClick={() => lead(m.id)}>
        <b>{crewName(m.kind, m.id)}</b><span>{i === 0 ? 'Commander · ' : i > 0 ? 'Companion · ' : ''}Lv {m.level}{starter(m.kind).role ? ` · ${starter(m.kind).role}` : ''}</span>
        <span className="sh-hp" aria-hidden="true"><i style={{ width: `${ceil > floor ? Math.round(100 * Math.max(0, m.xp - floor) / (ceil - floor)) : 0}%` }} /></span>
      </button>{i > 0 && <button type="button" className="sh-link" onClick={() => lead(m.id)}>Make commander</button>}</li>; })}</ul>
    <footer className="sh-controls"><button ref={start} type="button" className="sh-primary" data-start disabled={need === 0 || picked.length !== need} onClick={() => onStart(picked, threat)}>Start the shift</button>
      {onHome && <button type="button" className="sh-link" data-modes onClick={onHome}>Town</button>}</footer>
  </main>;
}

/** The dev-only Test Lab: start a shift at a scenario. */
function LabScreen({ onPick, onClose }: { onPick: (s: ShiftState) => void; onClose: () => void }) {
  const list = useMemo(() => SCENARIOS, []);
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus(), []);
  return <main className="sh-app" data-screen="lab">
    <header className="sh-top"><b>Test Lab</b><button type="button" className="sh-link" onClick={onClose}>Close</button></header>
    <ul className="sh-picks">{list.map((sc, i) => <li key={sc.id}><button ref={i === 0 ? first : undefined} type="button" className="sh-card" data-scenario={sc.id} onClick={() => onPick(sc.build())}><b>{sc.name}</b></button></li>)}</ul>
  </main>;
}
