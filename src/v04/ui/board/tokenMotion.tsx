/**
 * S5 (the lead's rebalance: S2's item 5, the raid board's motion polish). The party token's motion, as pure per-frame
 * curves S2's BoardStage calls from its frame loop (S2 keeps layout, camera and layering):
 * - hop: one arc per tile, with a little anticipation, and a squash as the feet land;
 * - lap: the lift back to the lobby; the token sinks into the floor, then drops in from above and squashes on landing;
 * - brace: the beat before a room fight (RaidView's pause before the battle opens): a short jump in place;
 * - a paper-dust puff where it lands (LandingDust, Web Animations: no stylesheet, so no CSS growth).
 * Board speed is 1× or 2× only (4× is for battles). Reduced motion: none of it (BoardStage already jumps the token).
 */
import { useEffect, useRef } from 'react';
import { boardPace, stepMs } from '../dice/RaidDie';

export type HopKind = 'hop' | 'lap' | 'brace';
export interface TokenFrame { /** px above the floor */ lift: number; sx: number; sy: number; opacity: number; /** px down (the sink) */ dy: number }
export const HOP_MS = 190;
export const LAP_MS = 520;
export const BRACE_MS = 300;
export const DUST_MS = 520;

/**
 * A hop's or a lap's length at board speed (1× or 2×; a 4× request reads as 2×). A hop fits inside RaidView's tile step
 * (stepMs, 92% of it), so a roll of 4–6 reads as separate hops, each with its landing, never one glide; RaidView holds
 * the step after the lift for LAP_MS (lapStepMs), so the sink and drop-in play whole.
 */
export function hopMs(kind: HopKind, speed: number): number {
  const s = boardPace(speed || 1); // the board's own pace (1× and 2×; faster requests are capped there)
  if (kind === 'hop') return Math.min(Math.round(HOP_MS / s), Math.round(stepMs(speed) * 0.92));
  return Math.round((kind === 'lap' ? LAP_MS : BRACE_MS) / s);
}
/** RaidView's hold after the lift (the step that plays the lap): LAP_MS at board pace. */
export const lapStepMs = (speed: number): number => Math.round(LAP_MS / boardPace(speed));

const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
/** The landing squash over the last `span` of a move (wide and short, then back to 1). */
function squash(k: number, span: number): { sx: number; sy: number } {
  if (k < 1 - span) return { sx: 1, sy: 1 };
  const q = Math.sin(Math.PI * ((k - (1 - span)) / span)); // 0 → 1 → 0
  return { sx: 1 + 0.12 * q, sy: 1 - 0.14 * q };
}
/** The token at progress `k` (0–1) of a hop or a lap. `along` is the travel share (0–1) for x/y interpolation. */
export function tokenFrame(kind: HopKind, k: number): TokenFrame & { along: number } {
  k = Math.min(1, Math.max(0, k));
  if (kind === 'brace') { // a crouch, a short jump on the spot, a squash: "here they come"
    const air = k < 0.25 ? 0 : Math.sin(Math.PI * ((k - 0.25) / 0.75));
    const { sx, sy } = k < 0.25 ? { sx: 1 + 0.1 * Math.sin(Math.PI * (k / 0.25)), sy: 1 - 0.12 * Math.sin(Math.PI * (k / 0.25)) } : squash(k, 0.2);
    return { lift: air * 16, sx, sy, opacity: 1, dy: 0, along: 1 };
  }
  if (kind === 'hop') {
    // A small crouch (first 12%), then the arc, peaking a touch higher than before (38 px), then the landing squash.
    const crouch = k < 0.12 ? Math.sin(Math.PI * (k / 0.12)) : 0;
    const air = k < 0.12 ? 0 : Math.sin(Math.PI * ((k - 0.12) / 0.88));
    const { sx, sy } = k < 0.12 ? { sx: 1 + 0.06 * crouch, sy: 1 - 0.08 * crouch } : squash(k, 0.18);
    return { lift: air * 38, sx, sy, opacity: 1, dy: 0, along: k < 0.12 ? 0 : ease((k - 0.12) / 0.88) };
  }
  // The lap: sink (0–0.45), gone (0.45–0.55, the jump happens here), drop in from above (0.55–1).
  if (k < 0.45) { const s = k / 0.45; return { lift: 0, sx: 1 + 0.08 * s, sy: 1 - 0.4 * s, opacity: 1 - s, dy: 18 * s, along: 0 }; }
  if (k < 0.55) return { lift: 0, sx: 1, sy: 1, opacity: 0, dy: 0, along: 1 };
  const d = (k - 0.55) / 0.45;
  const fall = 1 - d * d; // gravity: slow at the top, fast at the floor
  const { sx, sy } = squash(k, 0.14);
  return { lift: 64 * fall, sx, sy, opacity: Math.min(1, d * 2.5), dy: 0, along: 1 };
}

/** The paper-dust puff at a landing: six paper flecks spread and fade (Web Animations, aria-hidden). Place it with the ring. */
export function LandingDust({ size = 40 }: { size?: number }) {
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const flecks = Array.from(box.current?.children ?? []) as HTMLElement[];
    const runs = flecks.map((el, i) => {
      const a = i * 60 + 15, r = size * 0.55;
      return typeof el.animate === 'function' ? el.animate([
        { opacity: 0.9, transform: `rotate(${a}deg) translateX(${size * 0.12}px) scale(1)` },
        { opacity: 0, transform: `rotate(${a}deg) translateX(${r}px) translateY(-${size * 0.15}px) scale(0.6)` },
      ], { duration: DUST_MS, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }) : null;
    });
    return () => runs.forEach(run => run?.cancel());
  }, [size]);
  return <span ref={box} className="ld-dust" aria-hidden="true" style={{ position: 'absolute', left: '50%', bottom: '30%', width: 0, height: 0, pointerEvents: 'none' }}>
    {[0, 1, 2, 3, 4, 5].map(i => <i key={i} style={{ position: 'absolute', left: -3, top: -2, width: 6, height: 4, borderRadius: 1, background: 'var(--surface-card)', boxShadow: '0 0 0 1px var(--edge)', opacity: 0 }} />)}
  </span>;
}
