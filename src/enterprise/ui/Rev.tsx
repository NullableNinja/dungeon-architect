/**
 * S5 (Q2-124, the lead's M8 Revenue ruling): a Revenue number in a tight spot. From a quadrillion up `formatRevenue`
 * spells the name out ("2.70 octillion"), which doesn't fit a button at 320 px; this shows `formatRevenueShort`
 * ("2.70 oct.") and keeps the full text in `title` and for screen readers. Below a quadrillion both read the same.
 */
import { revenueNum, revenueShort } from './revenue';

export function Rev({ x, rate = false }: { x: number; rate?: boolean }) {
  const full = `${revenueNum(x)}${rate ? '/s' : ''}`, short = `${revenueShort(x)}${rate ? '/s' : ''}`;
  if (full === short) return <>{full}</>;
  return <span className="en-num" title={full} data-rev-full={full}><span aria-hidden="true">{short}</span><span className="en-sr">{full}</span></span>;
}
