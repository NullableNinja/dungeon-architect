/**
 * The Budget Wheel (doc 72 §4.4): one ticket, one spin. Anticipation: the wheel winds up, spins its seeded turns and
 * eases out, ticking past each segment (`reel_spin`, then `reel_stop`). On the event's last day the Year-end surplus
 * ring opens: fewer, bigger segments, the same expected gold. The stop was drawn when the ticket was spent.
 */
import { useEffect, useState } from 'react';
import { SURPLUS_TABLE, SURPLUS_WHEEL, WHEEL, type WheelPlay, type WheelSegment } from '../../../engine/liveEvents/events/budgetWheel';
import { PRIZE_NAME } from '../../../engine/liveEvents/events/contract';
import { play } from '../../sound';
import { eventSfx, eventSfxReady, warmEventSfx } from '../sound';
import { GameFrame, ResultBanner, grantWords, payoff, runBulk, topTier, useBeats, useSleep, type GameScreenProps, type PlayOutcome } from './shared';

const R0 = 100;
function arc(s: WheelSegment, r: number, inner = 0): string {
  const p = (t: number, rad: number) => { const a = 2 * Math.PI * t - Math.PI / 2; return `${R0 + rad * Math.cos(a)} ${R0 + rad * Math.sin(a)}`; };
  const big = s.to - s.from > 0.5 ? 1 : 0;
  return `M ${p(s.from, inner)} L ${p(s.from, r)} A ${r} ${r} 0 ${big} 1 ${p(s.to, r)} L ${p(s.to, inner)} ${inner ? `A ${inner} ${inner} 0 ${big} 0 ${p(s.from, inner)}` : ''} Z`;
}
/** Rotation (degrees) that puts turn `stop` under the pointer at the top, after `turns` full turns from `from`. */
export const spinTo = (from: number, stop: number, turns: number) => { const base = Math.ceil(from / 360) * 360; return base + turns * 360 + (360 - stop * 360); };

export function BudgetWheelGame(props: GameScreenProps<WheelPlay> & { surplus?: boolean }) {
  const [deg, setDeg] = useState(0);
  const [spinMs, setSpinMs] = useState(0);
  const [busy, setBusy] = useState(false);
  const [lit, setLit] = useState<{ ring: WheelPlay['ring']; seg: number } | null>(null);
  const [result, setResult] = useState<{ k: number; words: string; tier: ReturnType<typeof topTier>; note?: string } | null>(null);
  const beat = useBeats(), sleep = useSleep();
  const ring = props.surplus ? 'surplus' : 'inner';
  const segs = ring === 'surplus' ? SURPLUS_WHEEL : WHEEL;
  useEffect(() => warmEventSfx(['wheel_tick']), []);

  async function one(): Promise<PlayOutcome<WheelPlay> | null> {
    const o = props.onPlay(); if (!o) return null;
    setResult(null); setLit(null);
    const ms = beat(2600 + o.play.turns * 250);
    setSpinMs(ms); setDeg((d) => spinTo(d, o.play.stop, o.play.turns)); play('reel_spin');
    // ticks slow down with the wheel (anticipation)
    const ticks = 14; for (let i = 0; i < ticks; i += 1) { if (!(await sleep(Math.round((ms * 0.7) * ((i + 1) ** 2 - i ** 2) / ticks ** 2)))) return o; if (eventSfxReady()) eventSfx('wheel_tick', { pitch: i >= ticks - 3 ? 2 : 0 }); else play('coin_tick'); }
    if (!(await sleep(Math.round(ms * 0.3)))) return o;
    play('reel_stop'); setLit({ ring: o.play.ring, seg: o.play.segment });
    const tier = topTier(o.grants); payoff(tier);
    setResult({ k: Date.now(), tier, words: grantWords(o.grants, props.R), note: o.play.ring === 'surplus' ? 'Year-end surplus' : undefined });
    await sleep(beat(500));
    return o;
  }
  async function go(n: number) { setBusy(true); const all = await runBulk(n, one); if (all.length > 1) { const gs = all.flatMap((o) => o.grants); setResult({ k: Date.now(), tier: topTier(gs), words: grantWords(gs, props.R), note: `${all.length} spins` }); } setBusy(false); }

  return (
    <GameFrame id="wheel" title="The Budget Wheel" tag="Use it or lose it. (You never lose it.)" tickets={props.tickets} R={props.R} busy={busy}
      verb="Spin" onOne={() => void go(1)} onFive={() => void go(Math.min(5, props.tickets))} onClose={props.onClose} table={ring === 'surplus' ? SURPLUS_TABLE : undefined}
      banner={ring === 'surplus' ? <p className="eg-banner eg-banner--surplus">Last day · the Year-end surplus ring is open: fewer, bigger segments, the same gold on average.</p> : null}
      result={result ? <ResultBanner k={result.k} tier={result.tier} words={result.words} note={result.note} /> : null}>
      <div className="eg-wheel-wrap">
        <span className="eg-wheel-pointer" aria-hidden />
        <svg viewBox="0 0 200 200" className="eg-wheel" role="img" aria-label={`Budget Wheel, ${segs.length} segments`}
          style={{ transform: `rotate(${deg}deg)`, transitionDuration: `${spinMs}ms` }}>
          {segs.map((s, i) => <path key={i} d={arc(s, 96, 22)} className={`eg-seg eg-seg--${s.tier}${lit && lit.ring === ring && lit.seg === i ? ' is-lit' : ''}`}><title>{PRIZE_NAME[s.tier]}</title></path>)}
          <circle cx={R0} cy={R0} r={20} className="eg-wheel-hub" />
        </svg>
      </div>
    </GameFrame>
  );
}
export default BudgetWheelGame;
