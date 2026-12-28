// The raid's roll to landing (Package D §8, prototype 06): hold, throw, tumble, thunk, the number, then the hops.
//   hold:   touch-down lifts the Roll button's die 1.1 and rattles it; holding fills a charge ring over 600 ms. A tap
//           still rolls at once (the button's click is unchanged), and Enter rolls at once.
//   throw:  the die arcs to the board's centre (200 ms) and tumbles in 3D (400 ms), landing on the seeded face;
//   land:   the thunk at +600 ms, in sync with the landing (dice_land, the medium haptic for a hand roll), pops the number;
//   hold:   the face holds 350 ms (never under 150 ms at ×2 / ×4), then the path lights 1→N and the hero steps tile by
//           tile, about 180 ms a tile (the lead, from Tommy: the roll must be seen, not just heard).
// Every roll tumbles, a fork roll and an autopilot roll too (the lead, 2026-12-27: the roll must be seen). At ×2 and ×4
// the parts divide by speed with floors, and the landed face always shows for at least 150 ms. The 3D cube needs `transform-style: preserve-3d`; a WebView that flattens it gets the
// face-swap fallback, and so does reduced motion (a flash and the same sounds). Presentation only: the die is seeded
// by the engine before any of this plays.
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { play } from '../sound';
import { haptic, reducedMotion } from '../system/feel';
import './dice.css';

export interface RollTiming { throwMs: number; tumbleMs: number; landAt: number; hopAt: number }
/**
 * When the die lands and when the token may start walking (the lead, from Tommy: "I don't even SEE the dice roll").
 * At ×1 the die is thrown and tumbles for about 600 ms (throw 200 + tumble 400), lands on its face with the thunk at that
 * moment, and the face holds 350 ms before the first step. At ×2 and ×4 the parts divide by speed, but the landed face is
 * always visible for at least 150 ms. Autopilot rolls play the same animation at their speed (no instant landing any
 * more). Reduced motion: no tumble; the face shows for 400 ms, then the move.
 */
export function rollTiming(speed: number, { reduced = false }: { hand?: boolean; reduced?: boolean } = {}): RollTiming {
  const s = boardPace(speed);
  if (reduced) return { throwMs: 0, tumbleMs: 0, landAt: 0, hopAt: FACE_REDUCED_MS };
  const throwMs = Math.max(60, Math.round(200 / s)), tumbleMs = Math.max(90, Math.round(400 / s));
  const landAt = throwMs + tumbleMs;
  return { throwMs, tumbleMs, landAt, hopAt: landAt + faceHoldMs(s) };
}
/**
 * The lead (Tommy: "the character moves too damn fast even at 2×"): the board's 2× is no more than 1.6× the 1× pace. The
 * board has 1× and 2× only; a faster speed (an old setting, a test) paces like 2×.
 */
export const BOARD_PACE_MAX = 1.6;
export const boardPace = (speed: number) => Math.min(BOARD_PACE_MAX, Math.max(1, speed));
/** How long the landed face holds before the hero steps: 350 ms at ×1, never under 150 ms. */
export const faceHoldMs = (speed: number) => Math.max(150, Math.round(350 / boardPace(speed)));
/** Reduced motion: the face alone, then the move. */
export const FACE_REDUCED_MS = 400;
/** One tile of the hero's walk: about 180 ms at ×1, about 113 ms at 2× (the 1.6× cap). */
export const stepMs = (speed: number) => Math.max(60, Math.round(180 / boardPace(speed)));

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
