/**
 * v0.8 WP-06 reward host, split from RewardReveal.tsx in v1.0 W8 C10 (docs/46_PLATFORM.md §6): the host, the queue
 * hook-up, the paper confetti (the raid statement uses it too) and the reveal's stylesheet stay in the first-load chunk;
 * the reveal itself is a chunk of its own, prefetched on idle with the tab screens (lazyScreens.ts), so a reward that
 * opens later finds it ready and renders at once.
 */
import { Suspense, useEffect, type CSSProperties } from 'react';
import { RewardRevealScreen } from '../lazyScreens';
import { dismissReward, registerHost, useRewardQueue } from './store';
import './reward.css';

const ms = (n: number) => `${n}ms`;

/** Paper-bit confetti: 20 two-tone rectangles (cap 24 on mobile), transform and opacity only. */
export function Confetti({ delay = 0 }: { delay?: number }) {
  const COLORS = [['#b3122e', '#5e0718'], ['#e7b84c', '#8a5a1c'], ['#f1e3d3', '#cdb79c'], ['#ff3d8b', '#a0124f']] as const;
  return <div className="rw-confetti" aria-hidden="true">{Array.from({ length: 20 }, (_, i) => {
    const [face, edge] = COLORS[i % COLORS.length]!;
    const angle = (i * 137.5) % 360, dist = 90 + ((i * 53) % 110);
    const style = {
      '--dx': `${Math.round(Math.cos((angle * Math.PI) / 180) * dist)}px`, '--dy': `${Math.round(Math.sin((angle * Math.PI) / 180) * dist * 0.7 - 70)}px`,
      '--fall': `${140 + ((i * 37) % 120)}px`, '--spin': `${360 + ((i * 97) % 360)}deg`, '--face': face, '--edge': edge,
      animationDelay: ms(delay + (i % 5) * 30), animationDuration: ms(900 + ((i * 71) % 400)),
    } as CSSProperties;
    return <i key={i} style={style} />;
  })}</div>;
}

/** Mount once at the app root: plays queued reward moments one at a time. */
export function RewardHost() {
  const queue = useRewardQueue();
  useEffect(() => registerHost(), []);
  const top = queue[0];
  if (!top) return null;
  return <Suspense fallback={null}><RewardRevealScreen key={top.key} moment={top} onClose={() => dismissReward(top.key)} /></Suspense>;
}
