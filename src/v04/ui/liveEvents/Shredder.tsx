/**
 * Live events · The Shredder (doc 72 §4.1): one Raffle Ticket drops a crumpled memo through 8 rows of staples into 9 bins
 * (Jackpot at both edges). The tier is drawn first from the printed table; the memo then takes 8 bounces with exactly the
 * right number of rights to reach a bin of that tier. The animation only shows what was drawn.
 */
import { useEffect, useRef, useState } from 'react';
import { createRng } from '../../../engine/rng';
import type { CompanyState } from '../../engine/company';
import { abbreviate } from '../../engine/format';
import { PRIZES, frontierWinGold, playMiniGame, type PrizeTier } from '../../engine/liveEvents';
import type { Act } from '../act';
import { play } from '../sound';
import { TicketIcon } from './icons';
import { FootBar, KitButton } from '../kit';
import { eventArt, shredderBinArt } from './art';
import { eventCue, eventSfx, useEventRoute, warmEventSfx } from './sound';
const memoArt = eventArt('shredder-memo');

export const BINS: readonly PrizeTier[] = ['jackpot', 'large', 'medium', 'small', 'small', 'small', 'medium', 'large', 'jackpot'];
const ROWS = 8;
const TIER_TEXT: Record<PrizeTier, string> = { small: 'Small', medium: 'Medium', large: 'Large', jackpot: 'Jackpot' };
/** The memo's path: a bin of `tier`, then 8 left/right bounces with exactly `bin` rights (seeded by the play). */
export function memoPath(tier: PrizeTier, seed: string, play: number): { bin: number; rights: boolean[] } {
  const rng = createRng(seed, `shredder-path:${play}`);
  const bins = BINS.map((t, i) => (t === tier ? i : -1)).filter(i => i >= 0);
  const bin = bins[Math.floor(rng.nextFloat() * bins.length)]!;
  const rights = Array.from({ length: ROWS }, (_, i) => i < bin);
  for (let i = rights.length - 1; i > 0; i -= 1) { const j = Math.floor(rng.nextFloat() * (i + 1)); [rights[i], rights[j]] = [rights[j]!, rights[i]!]; }
  return { bin, rights };
}
const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const extraText = (p: (typeof PRIZES)[number]) => (p.redTape ? `+${p.redTape} Red Tape` : p.stubs ? `+${p.stubs} ticket stubs` : p.swag ? `+${p.swag} Swag Bag${p.swag > 1 ? 's' : ''}` : '');

interface Drop { key: number; bin: number; rights: boolean[]; tier: PrizeTier; gold: number; row: number }
export function Shredder({ company, act }: { company: CompanyState; act: Act }) {
  const ev = company.liveEvents!;
  const [drops, setDrops] = useState<Drop[]>([]);
  const [result, setResult] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  useEventRoute('events.minigame'); // E7: the mini-game's music
  useEffect(() => { warmEventSfx(['peg_tick', 'shredder_whirr']); return () => timers.current.forEach(t => window.clearTimeout(t)); }, []);
  const R = frontierWinGold(company);
  const run = (n: number) => {
    const count = Math.min(n, ev.tickets);
    if (!count) return;
    const made: Drop[] = []; let c = company; const tally: Record<string, number> = {};
    for (let i = 0; i < count; i += 1) {
      const playNo = c.liveEvents!.plays; const out = playMiniGame(c); c = out.company;
      const path = memoPath(out.prize.id, c.seed, playNo);
      made.push({ key: Date.now() + i, ...path, tier: out.prize.id, gold: out.paid.gold, row: reduced() ? ROWS : 0 });
      tally[out.prize.id] = (tally[out.prize.id] ?? 0) + 1;
    }
    // One action applies every play (the same seeded draws); the drops only animate them.
    act(x => { let y = x; for (let i = 0; i < count && (y.liveEvents?.tickets ?? 0) > 0; i += 1) y = playMiniGame(y).company; return y; }, 'envelope_flip');
    setDrops(made); setResult(null);
    const best = made.some(d => d.tier === 'jackpot') ? 'jackpot' : null;
    const summary = Object.entries(tally).map(([t, k]) => `${k} × ${TIER_TEXT[t as PrizeTier]}`).join(', ') + ` · +${abbreviate(made.reduce((a, d) => a + d.gold, 0))} gold`;
    if (reduced()) { setResult(summary); if (best) eventCue('jackpot', { fallback: 'jackpot' }); return; }
    eventSfx('shredder_whirr');
    const lead = made[0]!; // the first memo's bounces tick (the repeat gap keeps ×5 from piling up)
    for (let row = 1; row <= ROWS; row += 1) timers.current.push(window.setTimeout(() => { setDrops(ds => ds.map(d => ({ ...d, row }))); eventSfx('peg_tick', { pitch: lead.rights[row - 1] ? 1 : -1 }); }, row * 140));
    timers.current.push(window.setTimeout(() => { setResult(summary); if (best) eventCue('jackpot', { fallback: 'jackpot' }); else play('star_pop'); }, ROWS * 140 + 200));
  };
  return <section className="le-shredder" aria-label="The Shredder">
    <div className="le-pegs" aria-hidden="true">
      {Array.from({ length: ROWS }, (_, r) => <div key={r} className="le-peg-row" style={{ ['--n' as string]: r + 2 }}>{Array.from({ length: r + 2 }, (_, i) => <i key={i} />)}</div>)}
      {drops.map((d, i) => { const x = d.rights.slice(0, d.row).filter(Boolean).length - d.row / 2; return <span key={d.key} className="le-memo" style={{ transform: `translate(${x * 41 + (i - (drops.length - 1) / 2) * 3}px, ${d.row * 26}px)`, ...(memoArt ? { backgroundImage: `url(${memoArt})` } : {}) }} />; })}
    </div>
    <div className="le-bins">
      {BINS.map((t, i) => { const art = shredderBinArt(i); return <span key={i} className={`le-bin ${t} ${drops.some(d => d.row >= ROWS && d.bin === i) ? 'hit' : ''}`} style={art ? { backgroundImage: `url(${art})` } : undefined}>{TIER_TEXT[t][0]}</span>; })}
    </div>
    <p className="le-result" role="status" aria-live="polite">{result ?? '\u00a0'}</p>
    <table className="le-prizes" aria-label="Prize table">
      <thead><tr><th>Tier</th><th>Chance</th><th>Gold</th><th>Extra</th></tr></thead>
      <tbody>{PRIZES.map(p => <tr key={p.id}><td>{TIER_TEXT[p.id]}</td><td>{p.w}%</td><td>{abbreviate(Math.round(p.gold * R))}</td><td>{extraText(p)}</td></tr>)}</tbody>
    </table>
    <small className="le-dim">No blanks. The tier is drawn first; the memo only shows it.</small>
    <FootBar count={<><TicketIcon size={16} /> {ev.tickets}</>} label={`Raffle Ticket${ev.tickets === 1 ? '' : 's'}`}>
      <KitButton variant="secondary" reason={ev.tickets < 5 ? 'Needs 5 Raffle Tickets' : undefined} onClick={() => run(5)}>Drop ×5</KitButton>
      <KitButton variant="primary" reason={ev.tickets < 1 ? 'No Raffle Tickets left' : undefined} onClick={() => run(1)}>Drop</KitButton>
    </FootBar>
  </section>;
}
