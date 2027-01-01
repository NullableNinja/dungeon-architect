/**
 * H1 h1-059 (redesign C step 1, docs/98 and prototype C's "GO, held: why + alternatives"): the card a long press on GO
 * opens. GO's task, why, the next raid's odds before → after ("simulated on the real route"), two alternatives with
 * "Do this" (secondary: GO stays the one red), and in "See all" every row. It replaces the Menu's "What should I do
 * next?" and Head Office's "Next up". Its content is `goCard` (./goAdvice); this file only lays it out.
 */
import { useMemo } from 'react';
import type { CompanyState } from '../../engine/company';
import { oddsText } from '../../engine/advisor';
import type { DefendState } from '../defend';
import { useOddsVersion } from '../useOddsVersion';
import { goCard, type GoRow } from './goAdvice';
import type { GoCardMode } from './goCardStore';
import type { GoPick } from './GoBar';
import './goCard.css';

export interface GoHoldCardProps {
  company: CompanyState;
  defend: DefendState;
  now: number;
  today: string;
  /** The bar's own pick (what GO names right now). */
  pick: GoPick;
  mode: GoCardMode;
  /** Run a row (the bar closes the card first). */
  onRun: (row: GoRow) => void;
}

export function GoHoldCard({ company, defend, now, today, pick, mode, onRun }: GoHoldCardProps) {
  const oddsV = useOddsVersion(); // the odds land after the first paint (deferred reads)
  const minute = Math.floor(now / 60_000);
  const card = useMemo(() => { try { return goCard(company, defend, now, today, pick); } catch { return null; } },
    [company, defend, minute, today, pick, oddsV]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!card) return null;
  const rows = mode === 'all' ? card.all : card.instead;
  const { before, after } = card.odds ?? { before: null, after: null };
  return <div className="k-gocard" data-go-card={mode}>
    <span className="k-gocard-k">GO · why this, and what else</span>
    <b className="k-gocard-t">{card.title}</b>
    {card.why && <p className="k-gocard-why">{card.why}</p>}
    {after && <div className="k-gocard-odds" data-go-odds>
      <span className="k-gocard-odds-k">Next party</span>
      {before && <span className="k-gocard-was">{oddsText(before)}</span>}
      {before && <span aria-hidden="true">→</span>}
      <b className="k-gocard-now">{oddsText(after)}</b>
      <small>Simulated on the real route, traps and campfires included</small>
    </div>}
    {rows.length > 0 && <>
      <span className="k-gocard-h">{mode === 'all' ? 'Everything on your desk' : 'Or instead'}</span>
      <ul className="k-gocard-rows">
        {rows.map(r => <li key={r.id} data-go-alt={r.id}>
          <span className="k-gocard-row"><b>{r.text}</b>{r.sub && <small>{r.sub}</small>}</span>
          <button type="button" className="ds-btn ds-btn--secondary ds-press k-gocard-do" onClick={() => onRun(r)}>Do this</button>
        </li>)}
      </ul>
    </>}
    {card.waiting && <p className="k-gocard-wait" data-waiting>{card.waiting}</p>}
    <p className="k-gocard-note">GO never suggests anything that lowers your defence.</p>
  </div>;
}
