// The raid's roll to landing (Package D §8, prototype 06): hold, throw, tumble, thunk, the number, then the hops.
//   hold:   touch-down lifts the Roll button's die 1.1 and rattles it; holding fills a charge ring over 600 ms. A tap
//           still rolls at once (the button's click is unchanged), and Enter rolls at once.
//   throw:  the die arcs to the board's centre (280 ms) and tumbles in 3D (600 ms), landing on the seeded face;
//   land:   the thunk at +880 ms (dice_land, the medium haptic for a hand roll) pops the number;
//   move:   the first hop starts 120 ms later (it waited 400–700 ms before, D2-28).
// Every hand roll tumbles, a fork roll too. Autopilot rolls are quicker and at ×4 land at once. At ×2 and ×4 the parts
// divide by speed with floors. The 3D cube needs `transform-style: preserve-3d`; a WebView that flattens it gets the
// face-swap fallback, and so does reduced motion (a flash and the same sounds). Presentation only: the die is seeded
// by the engine before any of this plays.
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { play } from '../sound';
import { haptic, reducedMotion } from '../system/feel';
import './dice.css';

export interface RollTiming { throwMs: number; tumbleMs: number; landAt: number; hopAt: number }
/**
 * When the die lands and when the token may start walking. Hand rolls: throw 280 + tumble 600, land at 880, hop 120 ms
 * after, divided by speed (floors: land 260, the gap 80). Autopilot: the same at ×1 and ×2, at once at ×4. Reduced
 * motion: the face swaps at once and the walk starts 300 ms later.
 */
export function rollTiming(speed: number, { hand = false, reduced = false }: { hand?: boolean; reduced?: boolean } = {}): RollTiming {
  const s = Math.max(1, speed);
  if (reduced) return { throwMs: 0, tumbleMs: 0, landAt: 0, hopAt: 300 };
  if (!hand && s >= 4) return { throwMs: 0, tumbleMs: 0, landAt: 0, hopAt: 120 };
  const throwMs = Math.max(100, Math.round(280 / s)), tumbleMs = Math.max(160, Math.round(600 / s));
  const landAt = throwMs + tumbleMs;
  return { throwMs, tumbleMs, landAt, hopAt: landAt + Math.max(80, Math.round(120 / s)) };
}

/** Can this browser keep a 3D cube? (Low-end WebViews flatten preserve-3d.) */
export const supports3d = () => typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('transform-style', 'preserve-3d');

const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
/** The cube's resting turn for each face up (front is 1; the standard die: opposite faces sum to 7). */
const FACE_TURN: Record<number, [number, number]> = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
function Pips({ n }: { n: number }) {
  return <>{Array.from({ length: 9 }, (_, i) => <i key={i} className={PIPS[n]?.includes(i) ? 'on' : ''} />)}</>;
}

/**
 * The thrown die over the board. `hand`: the player rolled it (always tumbles; the haptic). `instant` (tests) or
 * reduced motion: the face swap. Keeps the older hooks: `.v5-dice-stage`, `data-settled`, `data-tumble-ms`,
 * `.v5-dice-result` (shown only once it has landed).
 */
export function RaidDie({ value, speed, hand = false, instant }: { value: number; speed: number; hand?: boolean; instant?: boolean }) {
  const reduced = useRef(instant ?? reducedMotion()).current;
  const flat = useRef(reduced || !supports3d()).current;
  const t = useRef(rollTiming(speed, { hand, reduced })).current;
  const [settled, setSettled] = useState(t.landAt === 0);
  const [face, setFace] = useState(() => (t.landAt ? 1 + ((value + 2) % 6) : value));
  const cube = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!t.landAt) { play('dice_land'); return; }
    play('dice_shake');
    const timers: number[] = [];
    let flick = 0;
    if (flat) flick = window.setInterval(() => setFace(f => 1 + ((f + 2) % 6)), 70);
    else if (cube.current && typeof cube.current.animate === 'function') {
      const [x, y] = FACE_TURN[value] ?? [0, 0];
      cube.current.animate([
        { transform: 'translate(-90px, 160px) scale(.6) rotateX(0deg) rotateY(0deg)' },
        { transform: `translate(-30px, -40px) scale(1.15) rotateX(${x + 300}deg) rotateY(${y + 220}deg)`, offset: t.throwMs / t.landAt },
        { transform: `translate(0, 0) scale(1) rotateX(${x + 720}deg) rotateY(${y + 540}deg)`, offset: 0.86 },
        { transform: `translate(0, 0) scale(1) rotateX(${x + 720}deg) rotateY(${y + 720}deg)` },
      ], { duration: t.landAt, easing: 'cubic-bezier(.2, .7, .3, 1)' });
    }
    timers.push(window.setTimeout(() => {
      window.clearInterval(flick); setFace(value); setSettled(true); play('dice_land');
      if (hand) haptic('medium', cube.current);
    }, t.landAt));
    return () => { window.clearInterval(flick); timers.forEach(x => window.clearTimeout(x)); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [x, y] = FACE_TURN[value] ?? [0, 0];
  return <div className={`v5-dice-stage jc-dice dd-stage${flat ? ' is-flat' : ''}`} data-settled={settled} data-tumble-ms={t.landAt} data-hand={hand || undefined}>
    {flat
      ? <span className={`v5-die big dd-flat ${settled ? 'jc-settle' : 'tumble jc-tumbling'}`} aria-hidden="true" data-face={settled ? value : face}><Pips n={settled ? value : face} /></span>
      : <span className="dd-scene" aria-hidden="true"><span ref={cube} className="dd-cube" data-face={value} style={{ transform: `rotateX(${x}deg) rotateY(${y}deg)` } as CSSProperties}>
          {[1, 2, 3, 4, 5, 6].map(n => <span key={n} className={`dd-face dd-f${n}`}><Pips n={n} /></span>)}
        </span><i className="dd-shadow" /></span>}
    {settled ? <b className="v5-dice-result dd-result">{value}</b> : <span className="jc-sr">Rolling</span>}
  </div>;
}

/**
 * Hold to roll on the existing Roll button: pointer-down lifts and rattles the button's die and starts the 600 ms charge
 * ring; release (the button's own click) throws. Returns props to spread on the button. The roll itself stays on the
 * button's onClick, so a tap, a click and Enter all roll at once.
 */
export function useHoldToRoll(enabled: boolean): { onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void; onPointerUp: () => void; onPointerCancel: () => void; onPointerLeave: () => void; 'data-hold'?: 'charging' } {
  const [charging, setCharging] = useState(false);
  const stop = () => setCharging(false);
  useEffect(() => { if (!enabled) setCharging(false); }, [enabled]);
  return {
    onPointerDown: e => { if (!enabled || e.button > 0) return; setCharging(true); play('dice_shake', { volume: 0.5 }); },
    onPointerUp: stop, onPointerCancel: stop, onPointerLeave: stop,
    ...(charging ? { 'data-hold': 'charging' as const } : {}),
  };
}
