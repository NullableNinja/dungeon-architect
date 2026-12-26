/**
 * The Break Room Vending Machine (doc 72 §5.4): three reels stop left to right (`reel_spin`, `reel_stop` each). When
 * the first two match, the third reel slows down: the anticipation beat. During Casual Friday one free pull a day sits
 * on top of the dock. The reels were dealt when the pull started.
 */
import { useState } from 'react';
import { REELS, type Reel, type VendingPull } from '../../../engine/liveEvents/events/vending';
import { play } from '../../sound';
import { REEL_ART } from './art';
import { GameFrame, ResultBanner, grantWords, payoff, runBulk, topTier, useBeats, useSleep, type GameScreenProps, type PlayOutcome } from './shared';

const REEL_NAME: Readonly<Record<Reel, string>> = { coffee: 'Coffee', paperclip: 'Paperclip', stapler: 'Stapler', briefcase: 'Briefcase' };

export function VendingGame(props: GameScreenProps<VendingPull> & { freeReady?: boolean; onFreePull?(): PlayOutcome<VendingPull> | null }) {
  const [reels, setReels] = useState<(Reel | null)[]>(['coffee', 'paperclip', 'briefcase']);
  const [spinning, setSpinning] = useState([false, false, false]);
  const [slow, setSlow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ k: number; words: string; tier: ReturnType<typeof topTier>; note?: string } | null>(null);
  const beat = useBeats(), sleep = useSleep();

  async function show(o: PlayOutcome<VendingPull>): Promise<PlayOutcome<VendingPull>> {
    setResult(null); setSpinning([true, true, true]); setSlow(false); play('reel_spin');
    const r = o.play.reels;
    for (let i = 0; i < 3; i += 1) {
      const tease = i === 2 && r[0] === r[1];
      if (tease) setSlow(true);
      if (!(await sleep(beat(i === 0 ? 700 : tease ? 1300 : 420)))) return o;
      setReels((cur) => { const n = cur.slice(); n[i] = r[i]!; return n; });
      setSpinning((cur) => { const n = cur.slice(); n[i] = false; return n; }); play('reel_stop');
    }
    setSlow(false);
    if (o.play.nearMiss) play('jam');
    const tier = topTier(o.grants); payoff(tier);
    setResult({ k: Date.now(), tier, words: grantWords(o.grants, props.R), note: o.play.free ? 'Free pull · Casual Friday' : o.play.nearMiss ? 'So close: two briefcases' : undefined });
    await sleep(beat(450));
    return o;
  }
  const one = async () => { const o = props.onPlay(); return o ? show(o) : null; };
  async function go(n: number) { setBusy(true); const all = await runBulk(n, one); if (all.length > 1) { const gs = all.flatMap((o) => o.grants); setResult({ k: Date.now(), tier: topTier(gs), words: grantWords(gs, props.R), note: `${all.length} pulls` }); } setBusy(false); }
  async function free() { if (!props.onFreePull) return; setBusy(true); const o = props.onFreePull(); if (o) await show(o); setBusy(false); }

  return (
    <GameFrame id="vending" title="The Vending Machine" tag="Break Room. Exact change not required." tickets={props.tickets} R={props.R} busy={busy}
      verb="Pull" onOne={() => void go(1)} onFive={() => void go(Math.min(5, props.tickets))} onClose={props.onClose}
      extraDock={props.freeReady ? <button type="button" className="eg-btn eg-btn--free" disabled={busy} onClick={() => void free()}><span className="eg-btn-verb">Free pull</span><span className="eg-btn-sub">Casual Friday · once today</span></button> : null}
      result={result ? <ResultBanner k={result.k} tier={result.tier} words={result.words} note={result.note} /> : null}>
      <div className={`eg-machine${slow ? ' is-tense' : ''}`}>
        <div className="eg-reels" role="img" aria-label={reels.every(Boolean) ? reels.map((x) => REEL_NAME[x!]).join(', ') : 'Reels spinning'}>
          {reels.map((x, i) => (
            <div key={i} className={`eg-reel${spinning[i] ? ' is-spinning' : ''}${slow && i === 2 ? ' is-slow' : ''}`}>
              {spinning[i] ? <div className="eg-reel-strip" aria-hidden>{[...REELS, ...REELS].map((y, j) => <img key={j} src={REEL_ART[y]} alt="" />)}</div> : <img src={REEL_ART[x!]} alt="" />}
            </div>))}
        </div>
        <p className="eg-machine-key">3 briefcases Jackpot · 3 staplers Large · 3 paperclips Medium · any pair Small</p>
      </div>
    </GameFrame>
  );
}
export default VendingGame;
