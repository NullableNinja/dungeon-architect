/**
 * S5 (doc 96, the calm raid): gold is hidden during raids, so when it changes a small "+N" rises from the raid's status
 * band and fades (reduced motion: it fades in place). Changes within GOLD_FLOAT_GATHER_MS add up to one float. Decorative
 * (aria-hidden): the ticker already says what paid. Anchors to its positioned parent (S7's band).
 */
import { useEffect, useRef, useState } from 'react';
import { abbreviate } from '../../engine/format';
import './goldFloat.css';

export const GOLD_FLOAT_GATHER_MS = 600;
export const GOLD_FLOAT_MS = 1400;

export function GoldFloat({ gold }: { gold: number }) {
  const last = useRef(gold), sum = useRef(0);
  const [shown, setShown] = useState<{ n: number; k: number } | null>(null);
  useEffect(() => {
    const d = gold - last.current; last.current = gold;
    if (!d) return;
    sum.current += d;
    const t = window.setTimeout(() => { const n = sum.current; sum.current = 0; if (n) setShown(s => ({ n, k: (s?.k ?? 0) + 1 })); }, GOLD_FLOAT_GATHER_MS);
    return () => window.clearTimeout(t);
  }, [gold]);
  useEffect(() => {
    if (!shown) return;
    const t = window.setTimeout(() => setShown(null), GOLD_FLOAT_MS);
    return () => window.clearTimeout(t);
  }, [shown]);
  if (!shown) return null;
  return <span key={shown.k} className={`gf-float${shown.n < 0 ? ' is-loss' : ''}`} data-gold-float={shown.n} aria-hidden="true">
    {shown.n > 0 ? '+' : '−'}{abbreviate(Math.abs(shown.n))}<small> gold</small>
  </span>;
}
