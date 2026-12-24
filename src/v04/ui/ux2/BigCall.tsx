// v1.0 UX pass 2: "the Big Call" (readiness audit, "make it special" move #1). Once per raid, the first corridor fork
// where the choice really matters (the corridors land on tiles Auto-path scores a whole step apart: a trap or staffed
// room against a campfire, a shrine or an empty hallway) pauses the raid, even under autopilot, on one clear choice card.
// Under Auto-path and Auto-continue it picks the recommended corridor itself after BIG_CALL_MS, with a visible countdown,
// so unattended play never stalls. The statement credits it ("Your call: …"). Presentation only: the choice is the same
// choosePath the fork bar makes, and the record lives in memory (no save field; after a reload a later fork may be it).
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { walk } from '../../engine/board';
import { forkCues } from '../../engine/choiceCues';
import type { CompanyState } from '../../engine/company';
import { dungeonOf, layoutOf } from '../../engine/dungeon';
import { bestFork, forkLandings } from '../../engine/forkChoice';
import { landingQuote } from '../../engine/quotes';
import type { RaidOutcome, RaidState } from '../../engine/raid';
import { useDialogFocus } from '../focus';
import { ChoiceCueRow } from '../guide/Cues';
import { coachActive } from '../help/seen';
import { prefersReducedMotion } from '../juice/motion';
import { tileLabel } from '../juice/hope';
import { theName } from './copy';
import { play } from '../sound';

/** How long the card waits under autopilot before it takes the recommended corridor (ms). */
export const BIG_CALL_MS = 8000;
/** The corridors must land this far apart on Auto-path's score (one landing step = 10) for the fork to be the Big Call. */
export const BIG_CALL_SPREAD = 10;

export interface BigCallRecord {
  seed: string; company: string; dungeon: number; raidNo: number; party: string;
  /** The fork it was: turn and move count. */
  at: string;
  recommended: number;
  /** What was chosen, by whom, and where it led ("Spike Pit", "−38 HP each"). */
  chosen?: number; byHand?: boolean; landed?: string; effect?: string; good?: boolean;
}
const records = new Map<string, BigCallRecord>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const forkKey = (r: RaidState) => `${r.turn}:${r.moves ?? 0}`;
/** Tests. */
export function resetBigCalls(): void { records.clear(); emit(); }

/** Whether the fork the raid is paused at is a Big Call candidate (pure: no record is read). */
export function bigCallFork(c: CompanyState, r: RaidState): boolean {
  if (r.stage !== 'fork' || !r.fork || r.replay || coachActive(c)) return false;
  const scored = forkLandings(c, r).filter(o => o.landing !== null);
  if (scored.length < 2) return false;
  const top = Math.max(...scored.map(o => o.score)), low = Math.min(...scored.map(o => o.score));
  return top - low >= BIG_CALL_SPREAD;
}
/** The Big Call due at this fork right now: none taken this raid yet (or this is it, still open), and the fork qualifies. */
export function bigCallDue(c: CompanyState, r: RaidState): boolean {
  const rec = records.get(r.seed);
  if (rec) return rec.at === forkKey(r) && rec.chosen === undefined;
  return bigCallFork(c, r);
}
/** Open the record for this fork (idempotent). */
export function openBigCall(c: CompanyState, r: RaidState): void {
  if (records.has(r.seed)) return;
  records.set(r.seed, { seed: r.seed, company: c.seed, dungeon: r.dungeon, raidNo: r.raidNo, party: r.info.name, at: forkKey(r), recommended: bestFork(c, r) });
  while (records.size > 6) records.delete(records.keys().next().value!);
  emit();
}
/** Note the choice (before choosePath runs, on the state the card showed). */
export function closeBigCall(c: CompanyState, r: RaidState, option: number, byHand: boolean): void {
  const rec = records.get(r.seed);
  if (!rec || rec.chosen !== undefined) return;
  const d = dungeonOf(c, r.dungeon), w = r.fork ? walk(layoutOf(d), r.fork.at, r.fork.steps, option) : null;
  const end = w ? w.path.at(-1) ?? option : option, t = d.tiles[end];
  const landed = t ? tileLabel(d, end) : 'corridor'; // a room by its own name ("the Urn Store")
  const cue = forkCues(c, r)[r.fork?.options.indexOf(option) ?? -1];
  records.set(r.seed, { ...rec, chosen: option, byHand, landed: w?.stop ? `${landed}, then another fork` : landed, effect: w?.stop ? '' : landingQuote(c, r, end), good: cue?.tone === 'good' });
  emit();
}
/** The Big Call of the raid a statement reports on, if this tab saw it. */
export function bigCallFor(o: Pick<RaidOutcome, 'dungeon' | 'raidNo' | 'partyName'>, company: string): BigCallRecord | null {
  let found: BigCallRecord | null = null;
  for (const r of records.values()) if (r.company === company && r.dungeon === o.dungeon && r.raidNo === o.raidNo && r.party === o.partyName && r.chosen !== undefined) found = r;
  return found;
}
export function useBigCalls(): number { return useSyncExternalStore(subscribe, () => records.size + [...records.values()].filter(r => r.chosen !== undefined).length, () => 0); }
/** The statement's line: "Your call: the outer corridor, onto Spike Pit (−38 HP each)." */
export function bigCallLine(rec: BigCallRecord): string {
  const where = `onto ${theName(rec.landed ?? 'corridor')}${rec.effect ? ` (${rec.effect})` : ''}`;
  if (!rec.byHand) return `Big Call: the timer ran out, so autopilot herded them ${where}.`;
  return rec.chosen === rec.recommended ? `Your call: you herded them ${where}.` : `Your call: you herded them ${where}, against Auto-path’s pick.`;
}

/**
 * The choice card. `auto` (Auto-path, Auto-continue): it counts down and takes `recommended` at zero. `onChoose(option,
 * byHand)` makes the move. Each corridor shows where it lands, what that does and the good-for-you / helps-them cue.
 */
export function BigCallCard({ company, r, auto, onChoose, inline = false }: { company: CompanyState; r: RaidState; auto: boolean; onChoose: (option: number, byHand: boolean) => void; inline?: boolean }) {
  const box = useRef<HTMLDivElement>(null), title = useRef<HTMLHeadingElement>(null);
  useDialogFocus(true, box, title, { trap: !inline });
  const rec = records.get(r.seed);
  const recommended = rec?.recommended ?? bestFork(company, r);
  const [left, setLeft] = useState(Math.round(BIG_CALL_MS / 1000));
  const done = useRef(false);
  const choose = (option: number, byHand: boolean) => { if (done.current) return; done.current = true; play(byHand ? 'card' : 'tap'); onChoose(option, byHand); };
  useEffect(() => { play('paper_rustle'); }, []);
  useEffect(() => {
    if (!auto) return;
    if (left <= 0) { choose(recommended, false); return; }
    const t = window.setTimeout(() => setLeft(s => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [auto, left]); // eslint-disable-line react-hooks/exhaustive-deps
  const d = dungeonOf(company, r.dungeon), layout = layoutOf(d);
  const cues = forkCues(company, r);
  const reduced = prefersReducedMotion();
  return <div className={inline ? 'draft-raid-bigcall' : 'v5-overlay ux2-bigcall'} role="dialog" aria-modal={inline ? undefined : true} aria-labelledby="ux2-bigcall-h" aria-describedby="ux2-bigcall-sub" ref={box} data-big-call={forkKey(r)}>
    <div className="ux2-bigcall-card">
      <small className="jc-kicker">The Big Call</small>
      <h2 id="ux2-bigcall-h" ref={title} tabIndex={-1}>This fork decides the raid</h2>
      <p id="ux2-bigcall-sub" className="ux2-bigcall-sub">One call per raid that really matters. {auto ? 'Autopilot waits for you, then takes its pick.' : 'Herd them your way.'}</p>
      <div className="ux2-bigcall-options" role="group" aria-label="Choose a corridor">
        {(r.fork?.options ?? []).map((o, i) => {
          const w = r.fork ? walk(layout, r.fork.at, r.fork.steps, o) : null;
          const end = w ? w.path.at(-1) ?? o : o, t = d.tiles[end];
          const name = t ? tileLabel(d, end) : 'Corridor';
          const shortcut = layout.chords.some(ch => ch.nodes[0] === o);
          const effect = w?.stop ? 'then another fork' : landingQuote(company, r, end);
          const tone = cues[i]?.tone ?? 'none';
          return <button key={o} type="button" className="ux2-bigcall-option" data-route={inline ? i + 1 : undefined} data-tone={tone} data-recommended={o === recommended ? '' : undefined} onClick={() => choose(o, true)}>
            <small>{shortcut ? 'Shortcut' : 'Outer corridor'}</small>
            <b>{name}</b>
            {effect && <span className="ux2-bigcall-effect">{effect}</span>}
            <ChoiceCueRow cue={cues[i] ? { ...cues[i]!, tone, autoPick: o === recommended } : undefined} />
          </button>;
        })}
      </div>
      {auto && <div className="ux2-bigcall-timer" data-big-call-timer={left}>
        <p aria-live="off">Autopilot takes the Auto-path pick in <b>{left} s</b></p>
        {!reduced && <i className="ux2-bigcall-bar" style={{ animationDuration: `${BIG_CALL_MS}ms` }} aria-hidden="true" />}
      </div>}
    </div>
  </div>;
}
