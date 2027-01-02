/**
 * S5, M1 (docs/99): the shift report. Stage cleared or fell, rolls, gates held, banked Gold and ore, XP per monster with
 * level-ups, and, stated on its own line, what expires (mutations and temporary allies). Actions: Another shift (the
 * one primary), Prep, Inspect last fight. Numbers come from the finished ShiftState and the profile before banking.
 */
import { board } from '../../engine/shift';
import { levelFromXp, type ShiftProfile } from '../../engine/save';
import type { ShiftState } from '../../engine/types';
import { MUTATION_RULES } from '../../engine/mutations';
import { kindName } from './copy';
import { crewName } from '../names'; // K1 (M8 names)
import './stage.css';

export interface ReportRow { kind: string; name: string; xp: number; from: number; to: number }
/** XP per permanent monster this shift and the level it reaches once banked (profile before settlement). */
export function reportRows(s: ShiftState, before: ShiftProfile): ReportRow[] {
  return Object.entries(s.earned.xp).filter(([, xp]) => xp > 0).map(([kind, xp]) => {
    const had = before.xp[kind] ?? 0;
    return { kind, name: crewName(kind), xp, /* K1 (M8 names): "Goblin Grunt · Night porter" */ from: levelFromXp(had), to: levelFromXp(had + xp) };
  });
}

export interface ShiftReportProps {
  state: ShiftState;
  /** The profile before this shift was banked (for level-ups). */
  before: ShiftProfile;
  onAnother: () => void;
  onPrep: () => void;
  /** Absent when there is no recorded fight to replay. */
  onInspect?: () => void;
}

export function ShiftReport({ state: s, before, onAnother, onPrep, onInspect }: ShiftReportProps) {
  const won = s.phase.t === 'report' && s.phase.won;
  const b = board(s), gates = Math.min(s.lap, b.laps);
  const rows = reportRows(s, before);
  const temps = s.crew.filter(c => c.temp);
  return <section className="sh-report" aria-labelledby="sh-report-title" data-won={won || undefined}>
    <p className="sh-kicker">Shift report</p>
    <h2 id="sh-report-title" className="sh-report-title">{won ? 'Stage cleared' : 'The gate fell'}</h2>
    <dl className="sh-report-facts">
      <div><dt>Rolls</dt><dd>{s.rolls}</dd></div>
      <div><dt>Gates held</dt><dd>{gates}/{b.laps}</dd></div>
      <div><dt>Gold banked</dt><dd data-gold>+{s.earned.gold}</dd></div>
      <div><dt>Ore banked</dt><dd data-ore>+{s.earned.ore}</dd></div>
    </dl>
    {rows.length > 0 && <ul className="sh-report-xp" aria-label="Experience">
      {rows.map(r => <li key={r.kind} data-xp={r.kind} data-level-up={r.to > r.from || undefined}>
        <span>{r.name}</span><span>+{r.xp} XP</span>{r.to > r.from ? <b>Lv {r.from} → {r.to}</b> : <small>Lv {r.from}</small>}
      </li>)}
    </ul>}
    <p className="sh-report-expire" data-expire>
      {s.mutations.length || temps.length
        ? <>Expire now: {[...s.mutations.map(m => MUTATION_RULES[m].name), ...temps.map(t => kindName(t.kind))].join(', ')}. Mutations and temporary allies last one shift.</>
        : <>Mutations and temporary allies last one shift; none were in play.</>}
    </p>
    <div className="sh-report-actions">
      <button type="button" className="sh-primary" onClick={onAnother} data-another>Another shift</button>
      <div className="sh-report-links">
        <button type="button" className="sh-link" onClick={onPrep} data-prep>Prep</button>
        {onInspect && <button type="button" className="sh-link" onClick={onInspect} data-inspect>Inspect last fight</button>}
      </div>
    </div>
  </section>;
}
