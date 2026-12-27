// S5: the promotion ceremony's card, as a light shell for the entry budget. The card (PromotionCardBody.tsx) loads in its
// own chunk, warmed when the browser is idle, so by the time a promotion happens it renders at once; only a promotion in
// the first idle moment waits for the chunk (the ceremony's takeover, sound and button are V04App's and never wait).
import { Suspense, lazy, type ComponentType } from 'react';
import './hq.css';

type Props = { rank: number; still?: boolean };
const load = () => import('./PromotionCardBody');
let Ready: ComponentType<Props> | null = null;
const Lazy = lazy(() => load().then(m => { Ready = m.PromotionCardBody; return { default: m.PromotionCardBody }; }));
if (typeof window !== 'undefined') {
  const idle = (window as { requestIdleCallback?: (f: () => void) => void }).requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 2000));
  idle(() => { void load().then(m => { Ready = m.PromotionCardBody; }, () => {}); });
}

export function PromotionCard(p: Props) {
  return Ready ? <Ready {...p} /> : <Suspense fallback={null}><Lazy {...p} /></Suspense>;
}
