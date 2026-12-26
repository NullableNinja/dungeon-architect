// The one Odometer (Package D §6, prototype 04): rolling digits, transform only. Every digit is a column whose strip of
// 0–9 (drawn by CSS, so it carries no text) slides with the Web Animations API on the compositor; separators and the
// unit letter are static and the unit letter flips when it changes. The roll lasts 400 + 160·log10|Δ| ms (capped at
// 1,200) up and 250 ms down (red tint, a 2% dip, a descending tick). Full digits below 100K, so a +27 raid reward
// visibly rolls 45,000 → 45,027 instead of hiding under "45.0K" (D2-22). Reduced motion: no roll; the final number
// shows at once with a 300 ms highlight, and the sounds stay.
//
// Screen readers and tests read only the final value (a visually hidden copy): never an intermediate frame.
// Presentation only: no game state here.
import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { abbreviate } from '../../engine/format';
import { play } from '../sound';
import { reducedMotion } from './feel';
import './feel.css';

/** The number as the odometer shows it: whole digits with separators under 100K, the game's abbreviation above. */
export function odoText(n: number): string {
  if (!Number.isFinite(n)) return abbreviate(n);
  const a = Math.abs(n);
  return a < 100_000 ? `${n < 0 && Math.floor(a) > 0 ? '-' : ''}${Math.floor(a).toLocaleString('en-US')}` : abbreviate(n);
}
/** How long a change rolls: 400 + 160·log10|Δ| ms up (capped at 1,200), 250 ms down, nothing for no change. */
export function rollMs(delta: number): number {
  if (!delta || !Number.isFinite(delta)) return 0;
  if (delta < 0) return 250;
  return Math.round(Math.min(1200, 400 + 160 * Math.log10(Math.max(1, Math.abs(delta)))));
}

// ---------- the wallet hold: a collect keeps the HUD number still until its first chit lands ----------
export type HoldKey = 'gold' | 'souls' | 'gems' | 'bones' | 'raid';
const holds = new Map<HoldKey, number>();
const holdListeners = new Set<() => void>();
let holdVersion = 0;
const emitHolds = () => { holdVersion++; for (const l of holdListeners) l(); };
/**
 * Hold an odometer at the number it shows (a collect calls this before the engine pays, so the roll starts when the
 * first chit lands). A safety timer always releases it.
 */
export function holdOdometer(keys: readonly HoldKey[], maxMs = 1500): () => void {
  const until = Date.now() + maxMs;
  for (const k of keys) holds.set(k, until);
  emitHolds();
  const t = typeof window === 'undefined' ? 0 : window.setTimeout(() => release(), maxMs);
  let done = false;
  function release() {
    if (done) return; done = true;
    if (t) window.clearTimeout(t);
    for (const k of keys) if ((holds.get(k) ?? 0) <= until) holds.delete(k);
    emitHolds();
  }
  return release;
}
export const isHeld = (k: HoldKey | undefined) => !!k && holds.has(k);
function useHeld(k: HoldKey | undefined): boolean {
  useSyncExternalStore(l => { holdListeners.add(l); return () => holdListeners.delete(l); }, () => holdVersion, () => 0);
  return isHeld(k);
}
/** Tests: drop every hold. */
export function resetOdometerHolds(): void { holds.clear(); emitHolds(); }

// ---------- the columns ----------
const CELLS = 30; // the strip is 0–9 three times, so a roll can run a whole lap
const isDigit = (ch: string | undefined) => !!ch && ch >= '0' && ch <= '9';
const digitsOf = (s: string) => Number(s.replace(/[^0-9]/g, '') || 0);
/** The same shape: the same separators and unit letter in the same places (then digits roll from digit to digit). */
const shapeOf = (s: string) => s.replace(/[0-9]/g, '0');

export interface Roll { /** column index from the right */ at: number; from: number; to: number }
/**
 * The cells each digit column rolls through (pure; unit-tested). Up rolls forward from the old digit's first lap, down
 * rolls back from its third lap; a column below the size of the change runs one extra lap. A new shape rolls every digit a lap up from 0.
 */
export function plan(prev: string, next: string, up: boolean): Roll[] {
  const same = shapeOf(prev) === shapeOf(next);
  const delta = Math.abs(digitsOf(next) - digitsOf(prev));
  const laps = same && delta > 0 ? Math.floor(Math.log10(delta)) : 0;
  const out: Roll[] = [];
  let digit = 0;
  for (let i = 0; i < next.length; i++) {
    const ch = next[next.length - 1 - i]!;
    if (!isDigit(ch)) continue;
    const old = same ? prev[prev.length - 1 - i] : undefined;
    const a = isDigit(old) ? Number(old) : 0, b = Number(ch);
    const lap = !same || digit < laps ? 10 : 0;
    if (up || !same) {
      const steps = (b - a + 10) % 10 + lap;
      if (steps) out.push({ at: i, from: a, to: a + steps });
    } else {
      const steps = (a - b + 10) % 10 + lap;
      if (steps) out.push({ at: i, from: a + 20, to: a + 20 - steps });
    }
    digit++;
  }
  return out;
}
const cellY = (cell: number) => `translateY(${(-100 * cell) / CELLS}%)`;

export interface OdometerProps {
  value: number;
  /** Hold the number still while this hold is set (a collect's chits are in the air). */
  hold?: HoldKey;
  /** Play pack 2's odometer_tick while it rolls and odometer_land as it lands (the wallet, collects, the raid wallet). */
  sound?: boolean;
  /** Override the roll length (a collect rolls for about 1,200 ms). */
  ms?: number;
  /** How the number reads (default `odoText`: full digits under 100K). The HUD passes `hudText` (K1, doc 70 §3.6.1). */
  format?: (n: number) => string;
  className?: string;
}

/**
 * The odometer. Renders the final value as text for assistive tech and tests (`.ds-sr`), and the visible digits as
 * aria-hidden columns. `className` keeps older hooks (`v8-odo`) working.
 */
export function Odometer({ value, hold, sound = false, ms, format = odoText, className = '' }: OdometerProps) {
  const held = useHeld(hold);
  const shownRef = useRef(value); // the number on screen (stays put while held)
  if (!held) shownRef.current = value;
  const shown = shownRef.current;
  const text = format(shown);
  const prevText = useRef(text), prevValue = useRef(shown);
  const root = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const from = prevValue.current, before = prevText.current;
    prevValue.current = shown; prevText.current = text;
    const el = root.current;
    if (!el || from === shown || before === text) return;
    const up = shown > from;
    const reduced = reducedMotion();
    const dur = reduced ? 0 : ms ?? rollMs(shown - from);
    el.dataset.dir = up ? 'up' : 'down';
    const clear = window.setTimeout(() => { if (el.dataset.dir) delete el.dataset.dir; }, Math.max(300, dur));
    if (sound) {
      if (up) {
        const ticks = dur ? Math.min(8, Math.max(2, Math.round(dur / 120))) : 0;
        for (let k = 0; k < ticks; k++) window.setTimeout(() => play('odometer_tick', { pitch: Math.min(8, k) }), Math.round((k * dur) / ticks));
        window.setTimeout(() => play('odometer_land'), dur);
      } else { play('odometer_tick', { pitch: -3 }); window.setTimeout(() => play('odometer_tick', { pitch: -7 }), 110); }
    }
    if (reduced || !dur || typeof el.animate !== 'function') { el.animate?.([{ filter: 'brightness(1.25)' }, { filter: 'none' }], { duration: 300 }); return () => window.clearTimeout(clear); }
    const cols = [...el.querySelectorAll<HTMLElement>('.ds-odo-col')].reverse(); // from the right
    const anims: Animation[] = [];
    for (const r of plan(before, text, up)) {
      const strip = cols[r.at]?.firstElementChild as HTMLElement | null;
      if (strip) anims.push(strip.animate([{ transform: cellY(r.from) }, { transform: cellY(r.to) }], { duration: dur, easing: up ? 'cubic-bezier(.2, .8, .2, 1)' : 'cubic-bezier(.4, 0, 1, 1)' }));
    }
    if (shapeOf(before) !== shapeOf(text)) for (const u of el.querySelectorAll<HTMLElement>('.ds-odo-ch')) anims.push(u.animate([{ transform: 'rotateX(90deg)' }, { transform: 'none' }], { duration: Math.min(260, dur), easing: 'ease-out' }));
    if (!up) anims.push(el.animate([{ transform: 'scale(1)' }, { transform: 'scale(.98)' }, { transform: 'scale(1)' }], { duration: dur }));
    return () => window.clearTimeout(clear);
  }, [shown, text, ms, sound]);
  return <span ref={root} className={`ds-odo ${className}`.trim()} data-odo={text} data-held={held || undefined}>
    <span className="ds-sr">{text}</span>
    <span className="ds-odo-face" aria-hidden="true">{[...text].map((ch, i) => isDigit(ch)
      ? <span key={`d${text.length - i}`} className="ds-odo-col"><i className="ds-odo-strip" style={{ transform: cellY(Number(ch) + 10) }} /></span>
      : <span key={`c${text.length - i}${ch}`} className="ds-odo-ch" data-ch={ch} />)}</span>
  </span>;
}
