// Income bars (Package D §6, prototype 04 "Collect and the odometer"): a supervisor row's shift fills across the row
// on Package B's cycle times (engine/branches.ts `cycleSeconds`: 20 s at D1, ×1.6 a dungeon, at most an hour), and
// each completed shift pops "+N" off the bar's end (S tier, decoration only) with a soft tick pitched by the row. A
// shift shorter than RUNNING_UNDER_S is a running shimmer with "+N/s". Display only: pay still accrues continuously
// and banks on Collect, as it always has.
//
// Cheap by design: the fill is one CSS transform animation phased to the last claim, so a row costs no JS per frame;
// the pop listens for the animation's own `animationiteration` event. Reduced motion fills in quarter steps, with no pop.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { abbreviate } from '../../engine/format';
import { play } from '../sound';
import { reducedMotion } from './feel';
import './feel.css';
import './income.css';

/** Shifts shorter than this are a running shimmer (prototype 04: "a running shimmer (cycle under 0.3 s)"; the row's
 * old solid bar started at 1.2 s, where a filling bar is already a blur). */
export const RUNNING_UNDER_S = 1.2;
/** Completion ticks: at most one every this many ms across every bar on the screen. */
export const TICK_GAP_MS = 400;
let lastTick = -Infinity;
/** Tests: forget the last tick. */
export const resetIncomeTicks = () => { lastTick = -Infinity; };

export const fmtCycle = (s: number) => (s < 10 ? `${Math.round(s * 10) / 10} s` : s < 60 ? `${Math.round(s)} s` : s < 3600 ? `${Math.round(s / 60)} min` : `${Math.round(s / 360) / 10} h`);
/** Where in its shift a bar is now (seconds into the loop, as a negative animation delay). */
export const barPhase = (now: number, lastClaim: number, cycle: number) => -((((now - lastClaim) / 1000) % cycle) + cycle) % cycle;

export interface IncomeBarProps {
  /** seconds a shift takes */ cycle: number;
  /** gold one shift pays */ perCycle: number;
  /** gold an hour, for the name */ rate: number;
  now: number; lastClaim: number;
  /** the row's place in its list: completion ticks rise a semitone a row */ index?: number;
  /** a reason the bar is not running ("No supervisor: hire one to run shifts") */ idle?: string;
  className?: string;
}
export function IncomeBar({ cycle, perCycle, rate, now, lastClaim, index = 0, idle, className = '' }: IncomeBarProps) {
  const [pops, setPops] = useState(0);
  const fill = useRef<HTMLElement>(null);
  const shift = useRef<() => void>(() => {});
  // A native listener (React maps animationiteration to a prefixed name where AnimationEvent is missing).
  useEffect(() => { const el = fill.current; if (!el) return; const on = () => shift.current(); el.addEventListener('animationiteration', on); return () => el.removeEventListener('animationiteration', on); }, [idle]);
  if (idle) return <div className={`ds-income ${className}`} data-idle="true"><i /><span>{idle}</span></div>;
  const running = cycle < RUNNING_UNDER_S;
  const name = `${abbreviate(rate)}/h: ${abbreviate(perCycle)} gold every ${fmtCycle(cycle)}`;
  shift.current = () => {
    if (running) return;
    if (reducedMotion()) return;
    setPops(p => p + 1);
    const t = Date.now();
    if (t - lastTick >= TICK_GAP_MS) { lastTick = t; play('coin_tick', { pitch: Math.min(8, index), volume: 0.35 }); }
  };
  return <div className={`ds-income ${className}`} data-running={running ? 'true' : undefined} role="img" aria-label={name}
    style={{ '--cycle': `${cycle}s`, '--phase': `${barPhase(now, lastClaim, cycle)}s` } as CSSProperties}>
    <i ref={fill} />
    <span><b>+{running ? `${abbreviate(perCycle / cycle)}/s` : abbreviate(perCycle)}</b><small>{running ? 'running' : fmtCycle(cycle)}</small></span>
    {pops > 0 && <em key={pops} data-n={pops} className="ds-income-pop" data-text={`+${abbreviate(perCycle)}`} aria-hidden="true" />}
  </div>;
}
