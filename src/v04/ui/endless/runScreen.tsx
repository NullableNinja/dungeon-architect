/**
 * v1.0 E2b (docs/71 §2.2, docs/78 §1.5): the Endless Dungeon's Overtime run on screen.
 *  - `EndlessRunCard`: the card E2's Endless home mounts: tickets, best floor, Clock in (or why not), Resume.
 *  - `EndlessRunScreen`: the run. The board is the LIVE diorama (BoardStage, docs/78 §3.6), unchanged: the party's
 *    token walks each floor's steps on it at 1/2/4×. Above it the floor, the bank and the crew's stamina; below it
 *    the beat's line and the dock: Clock in · floor N, Clock out · bank it, Auto, speed, Fast-forward.
 *  - `RunResults`: the results summary when a run ends (Clock out, a floor not held, floor 200).
 * Copy is the lead developer's functional draft for the narrative owner (docs/10). Words follow LANGUAGE.md v2:
 * the farm is "Overtime", started with "Clock in"; "run" and "shift" never appear on a control.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { CompanyState } from '../../engine/company';
import { CONTENT } from '../../engine/content';
import { abbreviate } from '../../engine/format';
import { shrineEffect } from '../../engine/raid';
import {
  ENDLESS_RUN, autoPick, clockIn, clockOut, endlessBestFloor, fastForward, fastForwardTo, fileRun, floorKind, floorMult,
  pickCard, playFloor, runBlock, runInProgress, runNextTicketHours, runOf, runTickets,
} from '../../engine/endless/run';
import { endlessOpen, farmOf } from '../../engine/endless/runSource';
import { floorPay } from '../../engine/endless/runPay';
import { RUN_TICKETS, type EndlessRun, type FloorReport, type FloorStep, type RunSummary } from '../../engine/endless/runState';
import { buildCrew } from '../../engine/shift';
import type { Act } from '../act';
import { BoardStage } from '../board/BoardStage';
import { UiIcon } from '../art';
import { useDialogFocus } from '../focus';
import { useBack } from '../nav';
import { cue, endlessMusic, useCue, useMusicRoute } from '../music'; // E7 (doc 77 §6): the run's music and cues
import { useDrawerHold } from '../paper';
import { useOverlay } from '../shell/overlay';
import { armTapShield } from '../shell/tapShield';
import { prefersReducedMotion } from '../juice/motion';
import { announce } from '../a11y/announce';
import { DisplayHeading, KitButton, Panel, TitleBar } from '../kit';
import { runCue, useRunMusic } from './runMusic';
import './run.css';

export type RunSpeed = 1 | 2 | 4;
const KIND_LABEL = { party: 'Party', raider: 'Raider', nemesis: 'Nemesis' } as const;
const GATE_NAME = { mini: 'Mini-boss room', mid: 'Mid-boss room', final: 'Final boss room' } as const;
const END_TITLE: Record<RunSummary['end'], string> = { clocked_out: 'Clocked out', fell: 'Overtime is over', max_floor: 'Top floor reached' };

/** The crew's stamina: the run crew's HP now, as a percent of full. */
export function runStamina(c: CompanyState, r: EndlessRun): number {
  const crew = buildCrew(c, r.crew, [], {});
  const max = crew.reduce((t, u) => t + u.stats.hp, 0);
  if (!max) return 0;
  return Math.round((100 * crew.reduce((t, u) => t + Math.min(u.stats.hp, r.crewHp[u.id] ?? u.stats.hp), 0)) / max);
}
const itemName = (c: CompanyState, uid: string) => { const item = c.inventory.find(i => i.uid === uid); return item ? CONTENT.gear.find(g => g.id === item.defId)?.name ?? null : null; };
const cardOf = (id: string) => CONTENT.cards.find(x => x.id === id);

// ---------- the card on the Endless home ----------
/** Tickets, best floor and the way in. E2's Endless home mounts this; `onOpen` shows the run screen. */
export function EndlessRunCard({ company, act, now, onOpen }: { company: CompanyState; act: Act; now: number; onOpen: () => void }) {
  if (!endlessOpen(company)) return null;
  const going = runInProgress(company);
  const block = runBlock(company, now);
  const tickets = runTickets(company, now);
  const best = endlessBestFloor(company);
  const start = () => { if (!going) act(c => clockIn(c, Date.now()), 'card'); onOpen(); };
  return <Panel className="er-card" data-endless-run-card aria-label="Overtime">
    <div className="er-card-head">
      <DisplayHeading level={3} size="h1">Overtime</DisplayHeading>
      <span className="er-tickets" aria-label={`${tickets} of ${RUN_TICKETS.cap} Overtime tickets`}>
        {Array.from({ length: RUN_TICKETS.cap }, (_, i) => <i key={i} className={i < tickets ? 'full' : ''} aria-hidden="true" />)}
      </span>
    </div>
    <p>Party after party walks your board, each floor {ENDLESS_RUN.floorStepPct}% tougher. Your crew&apos;s stamina carries over. Clock out any time and keep the bank.</p>
    <p className="er-card-meta"><span>Best floor <b>{best}</b></span>{tickets < RUN_TICKETS.cap && <span>Next ticket in {Math.ceil(runNextTicketHours(company, now))} h</span>}</p>
    <KitButton variant="primary" wide className="er-go" data-endless-clock-in reason={!going && block ? block : undefined} onClick={start}
      sub={going ? 'Your bank is waiting' : block ?? 'Spends one ticket'}>
      {going ? `Resume · floor ${runOf(company)!.floor}` : 'Clock in'}
    </KitButton>
  </Panel>;
}

// ---------- playback ----------
interface Playback { step: number; at: number; hop: boolean }
/** Walk the floor's steps on the board: each step's path tile by tile, then a pause on its beat. Reduced motion: no walk. */
function usePlayback(report: FloorReport | undefined, speed: RunSpeed, skip: number): { pb: Playback | null; playing: boolean } {
  const [pb, setPb] = useState<Playback | null>(null);
  const reduced = useRef(prefersReducedMotion()).current;
  const seen = useRef<FloorReport | undefined>(report);
  useEffect(() => {
    if (!report || report === seen.current) return;
    seen.current = report;
    if (reduced) { setPb(null); return; }
    const timers: number[] = [];
    let t = 0;
    report.steps.forEach((s, i) => {
      for (const tile of s.path) { timers.push(window.setTimeout(() => setPb({ step: i, at: tile, hop: true }), t)); t += 200 / speed; }
      timers.push(window.setTimeout(() => setPb(p => ({ step: i, at: s.path.at(-1) ?? p?.at ?? 0, hop: false })), t));
      t += (s.kind === 'quiet' || s.kind === 'lap' ? 350 : 800) / speed;
    });
    timers.push(window.setTimeout(() => setPb(null), t));
    setPb({ step: 0, at: 0, hop: false });
    return () => timers.forEach(window.clearTimeout);
  }, [report, speed, skip]); // eslint-disable-line react-hooks/exhaustive-deps
  return { pb, playing: !!pb };
}

function HpBar({ now, max, label, tone }: { now: number; max: number; label: string; tone: 'party' | 'crew' }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (100 * now) / max)) : 0;
  return <div className={`er-hp ${tone}`} role="img" aria-label={`${label} ${Math.round(pct)}%`}><span>{label}</span><div className="er-hp-track"><i style={{ width: `${pct}%` }} /></div><b>{Math.round(pct)}%</b></div>;
}

// ---------- the run screen ----------
export function EndlessRunScreen({ company, act, onClose }: { company: CompanyState; act: Act; onClose: () => void }) {
  const r = runOf(company);
  const summary = farmOf(company)?.summary;
  const [speed, setSpeed] = useState<RunSpeed>(2);
  const [auto, setAuto] = useState(false);
  const [skip, setSkip] = useState(0);
  const { pb, playing } = usePlayback(r?.last, speed, skip);
  const shown = useOverlay('endless-run', 'takeover', true, { origin: 'player' });
  const box = useRef<HTMLDivElement>(null);
  useDialogFocus(shown, box);
  useBack(shown, onClose);
  useDrawerHold(true);
  const last = r?.last;
  // E7: the run's music climbs with the floor; Nemesis and raider floors play the boss. ST-06 as a special floor starts,
  // and the held floor's cue once its playback ends (keys are per run, so a new run plays them again).
  const musicKind = pb && last ? last.kind : r ? floorKind(r.floor) : null;
  const tune = endlessMusic(pb && last ? last.floor : r?.floor ?? 1, musicKind === 'nemesis' || musicKind === 'raider' ? musicKind : null);
  useMusicRoute(r ? tune.route : null, tune.intensity);
  useCue(r && last && playing && last.kind !== 'party' ? `endless:${r.seed}:${last.floor}:in` : null, 'endless_warning');
  useCue(r && last && !playing && last.held ? `endless:${r.seed}:${last.floor}:held` : null, 'endless_floor_held');
  useEffect(() => {
    if (!last) return;
    announce(last.held ? `Floor ${last.floor} held: plus ${abbreviate(last.pay.gold)} gold banked.` : `Floor ${last.floor}: the party got through. Overtime is over and the bank is paid.`, { priority: 1 });
  }, [last]);
  // Auto: play the next floor when the last one has finished playing (taking the first card at a shrine).
  useEffect(() => {
    if (!auto || playing || !r || r.done) return;
    const t = window.setTimeout(() => act(c => playFloor(autoPick(c)), 'card'), 400 / speed);
    return () => window.clearTimeout(t);
  }, [auto, playing, r?.floor, r?.done]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (r?.done) setAuto(false); }, [r?.done]);
  // Music (doc 77, through runMusic.ts, on E7's routes and cues): the run's bed by depth, the boss bed on raider and
  // Nemesis floors and on boss-room beats; cues as a raider or Nemesis floor starts, when a boss room downs the party,
  // when a floor is held (after its playback), and when the bank is paid.
  const beat: FloorStep | undefined = pb && last ? last.steps[pb.step] : undefined;
  const musicFloor = pb && last ? last.floor : r?.floor ?? 1;
  useRunMusic(!!r && !r.done, musicFloor, floorKind(musicFloor), beat?.kind === 'boss');
  const cued = useRef<{ report?: FloorReport; warned?: FloorReport; boss?: string; done?: boolean }>({ report: last, warned: last, done: !!r?.done });
  useEffect(() => {
    if (!last || cued.current.warned === last) return;
    cued.current.warned = last;
    if (last.kind !== 'party') runCue('endless_warning');
  }, [last]);
  useEffect(() => {
    if (beat?.kind === 'boss' && beat.standing === 0 && last && cued.current.boss !== `${last.floor}:${pb!.step}`) { cued.current.boss = `${last.floor}:${pb!.step}`; runCue('boss_down'); }
  }, [beat]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (playing || !last || cued.current.report === last) return;
    cued.current.report = last;
    if (last.held) runCue('endless_floor_held');
  }, [playing, last]);
  useEffect(() => {
    if (!r?.done || cued.current.done) return;
    cued.current.done = true;
    runCue('endless_bank');
  }, [r?.done]);
  const toFloor = fastForwardTo(company);
  const stamina = useMemo(() => (r ? runStamina(company, r) : 0), [company, r]);
  if (!shown) return null;
  const close = () => { onClose(); armTapShield(); };
  let body: ReactNode;
  if (!r) body = summary ? <RunResults company={company} summary={summary} onDone={close} /> : <p className="er-empty">No Overtime in progress.</p>;
  else {
    const step: FloorStep | undefined = pb && last ? last.steps[pb.step] : undefined;
    const showing = pb && last ? last : undefined;
    const tokenAt = pb ? pb.at : 0;
    const lead = (showing ?? last)?.party[0];
    const gatesDone = showing ? showing.steps.slice(0, pb!.step + 1).filter(s => s.kind === 'boss').length : 0;
    const partyMax = showing ? showing.party.reduce((t, h) => t + h.maxHp, 0) : 0;
    const nextKind = r.done && last ? last.kind : floorKind(r.floor);
    const floorShown = showing ? showing.floor : r.done && last ? last.floor : r.floor;
    const line = step?.text ?? (last ? lastLine(last) : 'The lobby is quiet. Clock in to send the first party up.');
    const play = () => { if (playing || r.done) return; act(playFloor, 'card'); };
    body = <>
      <header className="er-top">
        <TitleBar back="Endless" onBack={close} title={<>Floor {floorShown}</>} />
        <span className={`er-kind ${(showing?.kind ?? nextKind)}`}>{KIND_LABEL[showing?.kind ?? nextKind]}</span>
      </header>
      <div className="er-bank" aria-label={`Banked: ${abbreviate(r.bank.gold)} gold, ${abbreviate(r.bank.souls)} souls, ${r.bank.crates + r.bank.rare} crates`}>
        <div><UiIcon name="gold" /><b>{abbreviate(r.bank.gold)}</b><small>gold banked</small></div>
        <div><UiIcon name="soul" /><b>{abbreviate(r.bank.souls)}</b><small>souls banked</small></div>
        <div><UiIcon name="chest" /><b>{r.bank.crates + r.bank.rare}</b><small>crates</small></div>
      </div>
      <HpBar now={stamina} max={100} label="Crew stamina" tone="crew" />
      {showing && step && <HpBar now={showing.kind === 'raider' ? showing.party[0]!.maxHp - step.after : step.after} max={partyMax} label={showing.kind === 'raider' ? 'Knocked off him' : 'Party HP'} tone="party" />}
      <div className="er-board" data-endless-board>
        <BoardStage company={company} d={r.d} token={lead ? { at: tokenAt, look: lead.look, classId: lead.classId, count: Math.max(1, step?.standing ?? (showing ?? last)!.party.length), hopping: !!pb?.hop } : undefined} monsterHp={r.crewHp} gatesDone={gatesDone} follow />
      </div>
      <p className="er-line" role="status" data-endless-line>{line}</p>
      {r.offer && !playing && !auto ? <CardPick offer={r.offer} onPick={id => act(c => pickCard(c, id), 'card')} />
        : <nav className="er-dock" aria-label="Overtime actions">
          <div className="er-controls">
            <div className="er-speed" role="group" aria-label="Speed">{([1, 2, 4] as RunSpeed[]).map(s => <button key={s} type="button" className={speed === s ? 'on' : ''} aria-pressed={speed === s} onClick={() => setSpeed(s)}>{s}×</button>)}</div>
            <button type="button" className={`er-auto${auto ? ' on' : ''}`} aria-pressed={auto} data-endless-auto onClick={() => setAuto(a => !a)}>Auto</button>
            {playing && <button type="button" className="er-skip" onClick={() => setSkip(s => s + 1)}>Skip</button>}
            {toFloor > 0 && !playing && <button type="button" className="er-ff" data-endless-ff onClick={() => act(c => fastForward(c, toFloor), 'card')}>Fast-forward to floor {toFloor}</button>}
          </div>
          <div className="er-main">
            <KitButton variant="secondary" data-endless-clock-out disabled={playing} sub="bank it all" onClick={() => { act(clockOut, 'coin'); cue('endless_bank', { musicOnly: true }); }}>Clock out</KitButton>
            <KitButton variant="primary" className="er-play" data-endless-play disabled={playing || auto} sub={nextLine(r)} onClick={play}>Clock in · floor {r.floor}</KitButton>
          </div>
        </nav>}
      {r.done && !playing && summary && <RunResults company={company} summary={summary} onDone={() => { act(fileRun, 'tap'); close(); }} />}
    </>;
  }
  const node = <div className="er-overlay" role="dialog" aria-modal="true" aria-label="Overtime" ref={box} data-endless-run>{body}</div>;
  return typeof document === 'undefined' ? node : createPortal(node, document.body);
}
function lastLine(f: FloorReport): string {
  if (f.kind === 'raider') return `Floor ${f.floor}: the raider leaves with ${Math.round(100 - (f.raiderPct ?? 0))}% of his HP. ${Math.round(f.raiderPct ?? 0)}% knocked off and banked.`;
  if (f.held) return `Floor ${f.floor} held${f.kind === 'nemesis' ? ': the Nemesis is beaten' : ''}. +${abbreviate(f.pay.gold)} gold banked.`;
  return `Floor ${f.floor}: they got through ${f.lostAt === 'board' ? 'the board' : `the ${GATE_NAME[f.lostAt ?? 'final']}`}. Overtime is over; the bank is paid.`;
}
function nextLine(r: EndlessRun): string {
  const kind = floorKind(r.floor);
  if (kind === 'raider') return 'The corporate raider walks in';
  if (kind === 'nemesis') return 'The Nemesis is back';
  const pay = floorPay(r.tier, r.floor);
  return `+${Math.round((floorMult(r.floor) - 1) * 100)}% party · +${abbreviate(pay.gold)} gold${pay.crate ? ' · a crate' : ''}`;
}

function CardPick({ offer, onPick }: { offer: string[]; onPick: (id: string) => void }) {
  return <Panel className="er-cards" aria-label="Card shrine: pick one card for the rest of Overtime" data-endless-cards>
    <DisplayHeading level={3} size="h1">Card shrine · pick one</DisplayHeading>
    <ul>{offer.map(id => { const card = cardOf(id); return <li key={id}><button type="button" data-card={id} onClick={() => onPick(id)}>
      <b>{card?.name ?? id}</b><small>{card?.flavor}</small><em>{effectText(id)}</em>
    </button></li>; })}</ul>
    <p className="er-note">It applies to every fight for the rest of Overtime.</p>
  </Panel>;
}
function effectText(id: string): string {
  const card = cardOf(id);
  if (!card) return '';
  const e = shrineEffect(card.effect);
  if (e.type === 'stat_pct') return `Crew ${e.stat} +${e.value}%`;
  if (e.type === 'heal_after_wave') return `Crew patch up ${e.value}% after each fight`;
  return '';
}

// ---------- results ----------
export function RunResults({ company, summary, onDone }: { company: CompanyState; summary: RunSummary; onDone: () => void }) {
  const newBest = summary.held > summary.bestBefore;
  const items = summary.items.map(uid => itemName(company, uid)).filter((x): x is string => !!x);
  const raider = summary.log.filter(x => x.kind === 'raider');
  const nemesis = summary.log.filter(x => x.kind === 'nemesis');
  const why = summary.end === 'clocked_out' ? 'You clocked out and kept the whole bank.'
    : summary.end === 'max_floor' ? 'The crew held every floor to the top. The whole bank is paid.'
    : `Floor ${summary.reached}'s party got through${summary.lostAt === 'board' ? '' : summary.lostAt ? ` the ${GATE_NAME[summary.lostAt]}` : ''}. Nothing is lost: the whole bank is paid.`;
  return <Panel className="er-results" role="status" aria-label="Overtime results" data-endless-results={summary.end}>
    <DisplayHeading level={3} size="title">{END_TITLE[summary.end]}</DisplayHeading>
    <p className="er-why">{why}</p>
    <dl className="er-stats">
      <div><dt>Floors held</dt><dd>{summary.held}</dd></div>
      <div><dt>Best floor</dt><dd>{Math.max(summary.bestBefore, summary.held)}{newBest && <em> · new best</em>}</dd></div>
      <div><dt>Gold</dt><dd>+{abbreviate(summary.paid.gold)}</dd></div>
      <div><dt>Souls</dt><dd>+{abbreviate(summary.paid.souls)}</dd></div>
      <div><dt>Crew XP</dt><dd>+{abbreviate(summary.paid.xp)} each</dd></div>
      <div><dt>Crates</dt><dd>{summary.paid.crates} supply{summary.paid.rare ? ` · ${summary.paid.rare} rare` : ''}</dd></div>
    </dl>
    {(raider.length > 0 || nemesis.length > 0) && <p className="er-specials">
      {raider.map(x => <span key={x.floor}>Floor {x.floor} raider: {Math.round(x.raiderPct ?? 0)}%</span>)}
      {nemesis.map(x => <span key={x.floor}>Floor {x.floor} Nemesis: {x.held ? 'beaten' : 'got away'}</span>)}
    </p>}
    {items.length > 0 && <p className="er-items"><b>From the crates:</b> {items.slice(0, 6).join(', ')}{items.length > 6 ? ` and ${items.length - 6} more` : ''}.</p>}
    <ol className="er-strip" aria-label="Floors">{summary.log.slice(-30).map(x => <li key={x.floor} className={`${x.kind}${x.held ? ' held' : ' lost'}`} title={`Floor ${x.floor}`}>{x.floor}</li>)}</ol>
    <KitButton variant="primary" wide className="er-done" data-endless-file onClick={onDone}>File the timesheet</KitButton>
  </Panel>;
}
