/**
 * S5, redesign C step 1 (docs/98, Tommy 2026-12-28; frames 06 Raid won and 07 Raid lost), behind `redesignC`: the
 * Statement's new parts, in their own chunk so the live game never fetches them. The route strip (Held / Breached per
 * room), what this raid filed (level-ups, a review that is ready: nothing pops up), a loss's Why with the best fix and its
 * odds before and after, the replay to run while you save up, and the one spend a won raid ends on (hold to confirm above
 * half your gold, Rule 6). No new CSS (the CSS reserve): the Statement's own classes, kit buttons and token styles.
 */
import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import type { RaidOutcome } from '../../engine/raid';
import { kitNum } from '../kit';
import { useOddsVersion } from '../useOddsVersion';
import { journalForOutcome } from '../juice/journal';
import { raidNewsFor } from './raidNews';
import { ROUTE_WORD, STATEMENT_SIMS, needsHold, oddsRead, oddsText, raidSpend, replayPick, routeCells, type OddsRead, type RaidSpend } from './redesignC';

const MARK_INK: Record<string, string> = { held: 'var(--role-crew-ink)', breached: 'var(--role-danger-ink)', unreached: 'var(--ds-text-2)' };
const MARK_BAR: Record<string, string> = { held: 'var(--role-crew)', breached: 'var(--role-action)', unreached: 'var(--surface-tab)' };
const small: CSSProperties = { display: 'block', font: '700 .78rem/1.25 var(--f-body)', color: 'var(--ds-text-2)' };

/** Held / Breached per room, in the order the party met them, then the Heart. */
export function RouteStrip({ company, o }: { company: CompanyState; o: RaidOutcome }) {
  const cells = routeCells(company, o, journalForOutcome(o, company.seed));
  if (!cells) return null;
  return <ol className="pa-pips" data-route-strip aria-label="Route" style={{ gridTemplateColumns: `repeat(${cells.length}, 1fr)`, margin: 0, padding: 0, listStyle: 'none', flex: 'none' }}>
    {cells.map(cell => <li key={cell.key} data-route={cell.mark} style={{ minWidth: 0, textAlign: 'center' }}>
      <i aria-hidden="true" style={{ display: 'block', height: 6, borderRadius: 3, background: MARK_BAR[cell.mark] }} />
      <span style={{ ...small, color: 'var(--ds-text)', marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cell.name}</span>
      <b style={{ ...small, color: MARK_INK[cell.mark], fontWeight: 900 }}>{ROUTE_WORD[cell.mark]}</b>
    </li>)}
  </ol>;
}

/** What the raid filed instead of popping up: level-ups and a performance review that is ready (opened by a tap). */
export function FiledLine({ o, review, onReview }: { o: RaidOutcome; review: boolean; onReview?: () => void }) {
  const news = raidNewsFor(o);
  const best = new Map<string, number>();
  for (const l of news?.levels ?? []) best.set(l.name, Math.max(best.get(l.name) ?? 0, l.level));
  const levels = [...best].map(([name, level]) => `${name} Lv ${level}`);
  if (!levels.length && !review) return null;
  const promos = levels.length + (review ? 1 : 0);
  return <div className="pa-row" data-filed={promos} style={{ alignItems: 'center', gap: 8, flex: 'none' }}>
    <span style={small}>{promos} promotion{promos === 1 ? '' : 's'} filed{levels.length ? `: ${levels.slice(0, 3).join(', ')}${levels.length > 3 ? ` +${levels.length - 3}` : ''}` : ''} · nothing pops up</span>
    {review && onReview && <button type="button" className="ds-btn ds-btn--ghost" data-filed-review onClick={onReview}>Review</button>}
  </div>;
}

/** The odds of the next raid now and after the fix (the one selector; read again once a deferred read is in). */
export function useOddsPair(company: CompanyState, n: number, apply: ((c: CompanyState) => CompanyState) | null): { before: OddsRead | null; after: OddsRead | null } {
  const v = useOddsVersion();
  const next = useMemo(() => { if (!apply) return null; try { const x = apply(company); return x === company ? null : x; } catch { return null; } }, [company, apply]);
  return useMemo(() => ({ before: oddsRead(company, n), after: next ? oddsRead(next, n) : null }), [company, next, n, v]); // eslint-disable-line react-hooks/exhaustive-deps
}

const oddsInk = (r: OddsRead | null) => (!r ? 'var(--ds-text-2)' : r.level === 'favoured' ? 'var(--role-crew-ink)' : r.level === 'even' ? 'var(--role-reward-ink)' : 'var(--role-danger-ink)');
/** A loss: Why, then the best fix as a card with the odds before and after it (frame 07). */
export function LossFix({ company, o, why, herd, note, fix }: { company: CompanyState; o: RaidOutcome; why: string; herd?: string; note?: string | null;
  fix: { title: string; cost: string; apply: (c: CompanyState) => CompanyState } | null }) {
  const { before, after } = useOddsPair(company, o.dungeon, fix?.apply ?? null);
  return <>
    <section className="pa-why" data-loss-why aria-label={`Why: ${why}`} style={{ gridTemplateColumns: '1fr', flex: 'none' }}>
      <div><b data-loss-reason>Why: {why}</b>{herd && <small data-loss-fix="herd">{herd}</small>}{note && <small data-strength-note>{note}</small>}</div>
    </section>
    {fix && <section className="pa-up" data-best-fix-c aria-label={`Best fix: ${fix.title}. ${oddsText(before)}${after ? (after.pct === before?.pct ? ', unchanged' : ` to ${oddsText(after)}`) : ''}`} style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 4, flex: 'none' }}>{/* .pa-up's look; it is hidden on short phones and beside Petty Cash, this card is not */}
      <span className="pa-row" style={{ ...small, display: 'flex' }}><b style={{ ...small, fontWeight: 900, textTransform: 'uppercase' }}>Best fix · {fix.cost}</b><span>simulated, {STATEMENT_SIMS} raids</span></span>
      <b style={{ font: '900 .95rem/1.2 var(--f-body)' }}>{fix.title}</b>
      {!before && <span style={small} data-odds-reading>Reading the odds…</span>}
      {before && <span className="pa-row" data-odds-before-after style={{ display: 'flex', alignItems: 'center', gap: 8, font: '900 .9rem/1.2 var(--f-body)' }} aria-hidden="true">
        <span style={{ color: oddsInk(before) }}>{oddsText(before)}</span>
        {after && after.pct === before.pct ? <span style={{ ...small, flex: 1, textAlign: 'right' }} data-odds-unchanged>unchanged in {STATEMENT_SIMS} test raids</span> : <>
          <i style={{ flex: 1, height: 2, background: 'var(--ds-text-2)' }} />
          <span style={{ color: oddsInk(after) }}>{after ? oddsText(after) : '…'}</span></>}
      </span>}
    </section>}
  </>;
}

/** "While you save up": the replay of an easier dungeon you cleared (frame 07). */
export function ReplayCard({ company, n, onReplay }: { company: CompanyState; n: number; onReplay: (apply: (c: CompanyState) => CompanyState) => void }) {
  const r = useMemo(() => replayPick(company, n), [company, n]);
  if (!r) return null;
  return <button type="button" className="pa-up" data-replay-c={r.n} onClick={() => onReplay(r.apply)} style={{ display: 'grid', gridTemplateColumns: '1fr auto', textAlign: 'left', border: 0, font: 'inherit', color: 'inherit', cursor: 'pointer', minHeight: 44, flex: 'none' }}>
    <span className="pa-up-text"><small style={{ ...small, fontWeight: 900, textTransform: 'uppercase', color: 'var(--role-reward-ink)' }}>While you save up</small><b>Replay {r.name} for stars</b><small>Borrows the crew posted there · wins pay gold and XP</small></span>
    <span aria-hidden="true" style={{ font: '900 1.2rem/1 var(--f-body)' }}>›</span>
  </button>;
}

/** The one spend a won raid ends on (null: nothing this raid did is affordable to upgrade); the Statement reads it here. */
export const spendFor = (company: CompanyState, o: RaidOutcome): RaidSpend | null => raidSpend(company, o, journalForOutcome(o, company.seed));

/** The red primary, with a hold to confirm when it spends more than half your gold (Rule 6). Keyboard activation is direct. */
export function HoldPrimary({ hold, onDo, label, sub, className = '', ...rest }: { hold: boolean; onDo: () => void; label: ReactNode; sub: ReactNode; className?: string; [data: `data-${string}`]: unknown }) {
  const [k, setK] = useState(0);
  const timer = useRef<number | null>(null);
  const stop = () => { if (timer.current !== null) window.clearInterval(timer.current); timer.current = null; setK(0); };
  const start = () => {
    if (!hold) return;
    const t0 = Date.now();
    timer.current = window.setInterval(() => { const p = Math.min(1, (Date.now() - t0) / HOLD_MS); setK(p); if (p >= 1) { stop(); onDo(); } }, 30);
  };
  return <button type="button" className={`v4-primary pa-next ${className}`} {...rest} data-hold={hold || undefined}
    onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
    onClick={e => { if (!hold || e.detail === 0) onDo(); }}>
    {hold && <span className="pa-fill" aria-hidden="true" style={{ width: `${k * 100}%` }} />}
    <span className="pa-next-label"><b>{label}</b><small>{sub}{hold ? ' · hold to confirm' : ''}</small></span>
  </button>;
}
export const HOLD_MS = 700;

/** The won raid's primary: "Upgrade the Floor Spikes" · 240 gold · leaves 3,892 · it fired twice this raid. */
export function SpendPrimary({ company, spend, onDo }: { company: CompanyState; spend: RaidSpend; onDo: () => void }) {
  return <HoldPrimary hold={needsHold(spend.gold, company.gold)} onDo={onDo} data-raid-spend className="pa-fix-primary" label={spend.title}
    sub={`${kitNum(spend.gold)} gold · leaves ${kitNum(spend.leaves)} · ${spend.why}`} />;
}

export { oddsText, oddsRead };
