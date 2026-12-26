/**
 * Live events, stream E3b: what every rotation mini-game screen shares (doc 72 §4–§5.4, LANGUAGE §6b).
 * The rhythm is the same everywhere so a play always feels like a play: **anticipation** (the die shakes, the wheel
 * spins, the reels run, the foil waits), **reveal** (the outcome the engine already fixed), **payoff** (a tier banner,
 * a sound sized to the tier, a buzz on the big ones, and the music ducks under `jackpot` / `milestone`, stream E7). Doc 72 §11's own cues (pack 3)
 * go through E3's `eventSfx`, silent until the pack is on the branch.
 * Reduced motion keeps every beat but shortens it to a highlight.
 *
 * The screens are controlled: the events core passes `onPlay`, which spends the Raffle Ticket, applies the grants and
 * returns the outcome the engine drew. A screen only shows it.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { abbreviate } from '../../../engine/format';
import { PRIZE_NAME, PRIZE_TABLE, PRIZE_TIERS, sumGrants, type PrizeGrant, type PrizeTier } from '../../../engine/liveEvents/events/contract';
import { buzz, play, type Sfx } from '../../sound';
import { useEventRoute } from '../sound';
import { reducedMotion } from '../../system/feel';
import { ICON } from './art';
import './games.css';

export interface PlayOutcome<P> { play: P; grants: PrizeGrant[] }
export interface GameScreenProps<P> {
  /** Raffle Tickets the player holds. */
  tickets: number;
  /** R: one won raid at the frontier, in gold (the core reads it at claim time). Used only to print gold amounts. */
  R: number;
  /** Spend one ticket and play. Returns the engine's outcome, or null when there is no ticket. */
  onPlay(): PlayOutcome<P> | null;
  onClose?(): void;
}

export const gold = (goldR: number, R: number) => abbreviate(Math.max(1, Math.round(goldR * R)));
/** What a set of grants says on the banner: "+1.2K gold · +1 Red Tape". */
export function grantWords(gs: readonly PrizeGrant[], R: number): string {
  const s = sumGrants(gs), out: string[] = [];
  if (s.goldR) out.push(`+${gold(s.goldR, R)} gold`);
  if (s.redTape) out.push(`+${s.redTape} Red Tape`);
  if (s.stubs) out.push(`+${s.stubs} ticket stub${s.stubs > 1 ? 's' : ''}`);
  if (s.tickets) out.push(`+${s.tickets} Raffle Ticket${s.tickets > 1 ? 's' : ''}`);
  if (s.swag) out.push(`+${s.swag} Swag Bag${s.swag > 1 ? 's' : ''}`);
  if (s.bp) out.push(`+${s.bp} BP`);
  return out.join(' · ');
}
/** The best tier among grants (for the banner and the payoff sound). */
export const topTier = (gs: readonly PrizeGrant[]): PrizeTier | null =>
  gs.reduce<PrizeTier | null>((best, g) => (g.tier && (!best || PRIZE_TIERS.indexOf(g.tier) > PRIZE_TIERS.indexOf(best)) ? g.tier : best), null);

/** The payoff, sized to the tier. The music ducks under `jackpot` and `milestone` (ui/music DUCK). */
const PAYOFF: Readonly<Record<PrizeTier, readonly Sfx[]>> = {
  small: ['star_pop'], medium: ['coin_tick', 'star_pop'], large: ['chest_open', 'milestone'], jackpot: ['jackpot', 'coin_shower'],
};
export function payoff(tier: PrizeTier | null): void {
  const cues = PAYOFF[tier ?? 'small'];
  cues.forEach((c, i) => (i === 0 ? play(c) : setTimeout(() => play(c), 180 * i)));
  if (tier === 'large') buzz(18); else if (tier === 'jackpot') buzz(40);
}

/** Beat lengths (ms). Reduced motion keeps the order, not the wait. */
export function useBeats() {
  const reduced = reducedMotion();
  return useCallback((ms: number) => (reduced ? Math.min(ms, 60) : ms), [reduced]);
}
/** A cancellable sleep tied to the screen: leaving mid-play stops the show, never the result (it is already paid). */
export function useSleep() {
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []); // StrictMode runs effects twice: re-arm on mount
  return useCallback((ms: number) => new Promise<boolean>((res) => setTimeout(() => res(alive.current), ms)), []);
}

/** The printed prize table: every mini-game shows it (doc 72 §5.2). */
export function PrizeTable({ R, rows }: { R: number; rows?: Readonly<Partial<Record<PrizeTier, { p: number }>>> }) {
  const [open, setOpen] = useState(false);
  const table = rows ?? PRIZE_TABLE;
  return (
    <details className="eg-odds" open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary>Prize table · no blanks</summary>
      <table><tbody>
        {PRIZE_TIERS.filter((t) => table[t]).map((t) => {
          const x = PRIZE_TABLE[t];
          const extra = x.redTape ? `+${x.redTape} Red Tape` : x.stubs ? `+${x.stubs} stubs` : x.swag ? `+${x.swag} Swag Bag${x.swag > 1 ? 's' : ''}` : '';
          return <tr key={t} className={`eg-tier--${t}`}><th>{PRIZE_NAME[t]}</th><td>{Math.round(table[t]!.p * 1000) / 10}%</td><td>{gold(x.goldR, R)} gold</td><td>{extra}</td></tr>;
        })}
      </tbody></table>
    </details>
  );
}

/** The result banner after a play: the tier stamp and what it paid. */
export function ResultBanner({ tier, words, note, k }: { tier: PrizeTier | null; words: string; note?: string; k: number }) {
  return (
    <div key={k} className={`eg-result eg-result--${tier ?? 'none'}`} role="status" aria-live="polite">
      {tier ? <span className="eg-result-stamp">{PRIZE_NAME[tier]}</span> : null}
      <span className="eg-result-words">{words}</span>
      {note ? <span className="eg-result-note">{note}</span> : null}
    </div>
  );
}

/** The frame: title and tag, ticket pill, the stage, the dock (Play, ×5), the printed table. */
export function GameFrame(props: {
  id: string; title: string; tag: string; tickets: number; R: number; busy: boolean; children: ReactNode; result?: ReactNode;
  verb: string; onOne(): void; onFive?(): void; extraDock?: ReactNode; table?: Readonly<Partial<Record<PrizeTier, { p: number }>>>; onClose?(): void; banner?: ReactNode;
}) {
  useEventRoute('events.minigame');
  const none = props.tickets <= 0;
  return (
    <section className={`eg eg--${props.id}`} aria-label={props.title} data-busy={props.busy || undefined}>
      <header className="eg-head">
        {props.onClose ? <button type="button" className="eg-back" onClick={props.onClose} aria-label="Back">‹</button> : null}
        <div className="eg-titles"><h2 className="eg-title">{props.title}</h2><p className="eg-tag">{props.tag}</p></div>
        <span className="eg-pill" aria-label={`${props.tickets} Raffle Tickets`}><img className="eg-pill-icon" src={ICON.ticket} alt="" aria-hidden />{props.tickets}</span>
      </header>
      {props.banner}
      <div className="eg-stage">{props.children}</div>
      <div className="eg-result-slot">{props.result}</div>
      <div className="eg-dock">
        {props.extraDock}
        <button type="button" className="eg-btn eg-btn--primary" disabled={props.busy || none} onClick={props.onOne}>
          <span className="eg-btn-verb">{props.verb}</span><span className="eg-btn-sub">{none ? 'No Raffle Tickets · earn them on the board' : '1 Raffle Ticket'}</span>
        </button>
        {props.onFive ? <button type="button" className="eg-btn eg-btn--secondary" disabled={props.busy || props.tickets < 2} onClick={props.onFive}>{props.verb} ×{Math.min(5, Math.max(2, props.tickets))}</button> : null}
      </div>
      <PrizeTable R={props.R} rows={props.table} />
    </section>
  );
}

/** Run up to five plays back to back (Roll ×5), each with its own show, and sum them on the last banner. */
export async function runBulk<P>(n: number, one: () => Promise<PlayOutcome<P> | null>): Promise<PlayOutcome<P>[]> {
  const out: PlayOutcome<P>[] = [];
  for (let i = 0; i < n; i += 1) { const r = await one(); if (!r) break; out.push(r); }
  return out;
}
