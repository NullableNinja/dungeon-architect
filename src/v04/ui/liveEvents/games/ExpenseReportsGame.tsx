/**
 * Expense Reports (doc 72 §4.3): nine foil boxes; three matching receipts win that tier. Drag across a box to scratch
 * it (or tap it), or Reveal all. Anticipation is the card itself: once two of a receipt show, the third box of a
 * possible match glows "one more". The card was dealt when the ticket was spent; scratching only uncovers it.
 */
import { useRef, useState, type PointerEvent } from 'react';
import { RECEIPT, type ExpensePlay } from '../../../engine/liveEvents/events/expenseReports';
import { PRIZE_NAME, PRIZE_TIERS } from '../../../engine/liveEvents/events/contract';
import { play } from '../../sound';
import { eventSfx } from '../sound';
import { RECEIPT_ART } from './art';
import { GameFrame, ResultBanner, grantWords, payoff, topTier, useBeats, useSleep, type GameScreenProps, type PlayOutcome } from './shared';

/** Pointer moves over a box before it counts as scratched (a quick swipe, not a hold). */
const SCRATCH_STROKES = 6;

export function ExpenseReportsGame(props: GameScreenProps<ExpensePlay>) {
  const [card, setCard] = useState<PlayOutcome<ExpensePlay> | null>(null);
  const [open, setOpen] = useState<boolean[]>(Array(9).fill(false));
  const [rub, setRub] = useState<number[]>(Array(9).fill(0));
  const [done, setDone] = useState(false);
  const [result, setResult] = useState<{ k: number; words: string; tier: ReturnType<typeof topTier> } | null>(null);
  const beat = useBeats(), sleep = useSleep();
  const finishing = useRef(false);

  const deal = () => {
    const o = props.onPlay(); if (!o) return;
    play('card_flip'); finishing.current = false;
    setCard(o); setOpen(Array(9).fill(false)); setRub(Array(9).fill(0)); setDone(false); setResult(null);
  };
  async function finish(o: PlayOutcome<ExpensePlay>) {
    if (finishing.current) return; finishing.current = true;
    if (!(await sleep(beat(250)))) return;
    play('review_stamp'); payoff(topTier(o.grants)); setDone(true);
    setResult({ k: Date.now(), tier: topTier(o.grants), words: grantWords(o.grants, props.R) });
  }
  const reveal = (i: number) => {
    if (!card || open[i]) return;
    const next = open.slice(); next[i] = true; setOpen(next); play('foil_flash');
    const shown = card.play.win.filter((w) => next[w]).length;
    if (shown === 3 || next.every(Boolean)) void finish(card);
  };
  async function revealAll() {
    if (!card) return;
    const order = [...Array(9).keys()].filter((i) => !open[i]).sort((a, b) => Number(card.play.win.includes(a)) - Number(card.play.win.includes(b)));
    const next = open.slice();
    for (const i of order) { next[i] = true; setOpen(next.slice()); play('foil_flash'); if (!(await sleep(beat(order.length > 3 ? 110 : 260)))) return; }
    void finish(card);
  }
  const onRub = (i: number) => (e: PointerEvent) => {
    if (e.buttons === 0 && e.pointerType === 'mouse') return;
    if (!open[i]) eventSfx('scratch_scrape');
    setRub((r) => { const n = r.slice(); n[i] = (n[i] ?? 0) + 1; if (n[i] === SCRATCH_STROKES) reveal(i); return n; });
  };
  /** A receipt with two showing whose third is still under foil: "one more". */
  const teaser = card && !done ? PRIZE_TIERS.find((t) => card.play.boxes.filter((b, i) => b === t && open[i]).length === 2 && card.play.boxes.some((b, i) => b === t && !open[i])) : undefined;

  return (
    <GameFrame id="scratch" title="Expense Reports" tag="Three matching receipts win. Every card pays." tickets={props.tickets} R={props.R}
      busy={!!card && !done} verb={card && !done ? 'Scratching…' : 'New card'} onOne={deal} onClose={props.onClose}
      extraDock={card && !done ? <button type="button" className="eg-btn eg-btn--secondary" onClick={() => void revealAll()}>Reveal all</button> : null}
      result={result ? <ResultBanner k={result.k} tier={result.tier} words={result.words} note={`Three ${RECEIPT[result.tier!].name.toLowerCase()}s`} /> : null}>
      <ul className="eg-legend" aria-label="Receipts">
        {PRIZE_TIERS.map((t) => <li key={t}><img src={RECEIPT_ART[t]} alt="" />{PRIZE_NAME[t]}</li>)}
      </ul>
      <div className={`eg-card${card ? '' : ' is-empty'}`} role="group" aria-label="Expense report">
        {card ? card.play.boxes.map((t, i) => (
          <button key={`${card.play.tier}-${i}`} type="button" className={`eg-box${open[i] ? ' is-open' : ''}${done && card.play.win.includes(i) ? ' is-win' : ''}${teaser === t && !open[i] ? ' is-tease' : ''}`}
            onClick={() => reveal(i)} onPointerMove={onRub(i)} aria-label={open[i] ? RECEIPT[t].name : 'Scratch'}>
            <img src={RECEIPT_ART[t]} alt="" className="eg-box-art" />
            {!open[i] ? <span className="eg-foil" style={{ opacity: 1 - Math.min(1, (rub[i] ?? 0) / SCRATCH_STROKES) * 0.7 }} /> : null}
          </button>)) : <p className="eg-card-empty">Spend a Raffle Ticket for a fresh expense report.</p>}
      </div>
      {teaser ? <p className="eg-tease" role="status">Two {RECEIPT[teaser].name.toLowerCase()}s… one more?</p> : null}
    </GameFrame>
  );
}
export default ExpenseReportsGame;
