/**
 * The Party Floor (doc 72 §4.2): a 20-space loop around the room; one Raffle Ticket rolls the die for your party
 * animal. Anticipation: the die shakes, then the pawn hops space by space (`walk_step`), slowing for the last two.
 * Reveal: the space lights. Payoff: the space's prize floats up; passing The Speech stamps the lap strip.
 */
import { useState } from 'react';
import { PARTY_LAPS, PARTY_LOOP, PARTY_SPACE, lapPrizeFor, type PartyFloorState, type PartyPlay } from '../../../engine/liveEvents/events/partyFloor';
import { PRIZE_NAME } from '../../../engine/liveEvents/events/contract';
import { play } from '../../sound';
import { eventSfx, eventSfxReady } from '../sound';
import { SPACE_ART } from './art';
import { GameFrame, ResultBanner, grantWords, payoff, runBulk, topTier, useBeats, useSleep, type GameScreenProps, type PlayOutcome } from './shared';

/** 20 spaces round a 6 × 6 grid's edge, clockwise from the top-left corner. */
export const ringCell = (i: number): { row: number; col: number } => {
  if (i < 6) return { row: 1, col: i + 1 };
  if (i < 10) return { row: i - 4, col: 6 };
  if (i < 16) return { row: 6, col: 6 - (i - 10) };
  return { row: 6 - (i - 15), col: 1 };
};
const lapLabel = (lap: number) => { const p = lapPrizeFor(lap); return p === 'swag2' ? '+2 Swag' : PRIZE_NAME[p]; };

export function PartyFloorGame(props: GameScreenProps<PartyPlay> & { state?: PartyFloorState }) {
  const [pos, setPos] = useState(props.state?.pos ?? 0);
  const [laps, setLaps] = useState(props.state?.laps ?? 0);
  const [face, setFace] = useState<number | null>(null);
  const [shaking, setShaking] = useState(false);
  const [hit, setHit] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ k: number; words: string; tier: ReturnType<typeof topTier>; note?: string } | null>(null);
  const beat = useBeats(), sleep = useSleep();

  async function show(o: PlayOutcome<PartyPlay>): Promise<boolean> {
    for (const m of o.play.moves) {
      if (m.face) {
        setShaking(true); play('dice_shake'); if (!(await sleep(beat(520)))) return false;
        setShaking(false); setFace(m.face); play('dice_land'); if (!(await sleep(beat(260)))) return false;
      } else { play('claim'); if (!(await sleep(beat(300)))) return false; }
      const steps = (m.to - m.from + PARTY_LOOP.length) % PARTY_LOOP.length || PARTY_LOOP.length;
      let at = m.from;
      for (let s = 0; s < steps; s += 1) {
        at = (at + 1) % PARTY_LOOP.length; setPos(at); play('walk_step');
        if (at === 0) { setLaps((l) => l + 1); if (eventSfxReady()) eventSfx('party_horn'); else play('milestone'); }
        if (!(await sleep(beat(s >= steps - 2 ? 300 : 170)))) return false; // anticipation: slow on the last two hops
      }
      setHit(m.to); if (!(await sleep(beat(220)))) return false; setHit(null);
    }
    return true;
  }
  async function one(): Promise<PlayOutcome<PartyPlay> | null> {
    const o = props.onPlay(); if (!o) return null;
    setResult(null);
    if (!(await show(o))) return o;
    const land = o.play.moves.at(-1)!.land, laps = o.play.moves.flatMap((m) => m.lapsPassed);
    const tier = topTier(o.grants); payoff(tier);
    setResult({ k: Date.now(), tier, words: grantWords(o.grants, props.R), note: `${PARTY_SPACE[land].name}${laps.length ? ` · lap ${laps.join(', ')} prize` : ''}` });
    await sleep(beat(450));
    return o;
  }
  async function go(n: number) {
    setBusy(true);
    const all = await runBulk(n, one);
    if (all.length > 1) { const gs = all.flatMap((o) => o.grants); const tier = topTier(gs); setResult({ k: Date.now(), tier, words: grantWords(gs, props.R), note: `${all.length} rolls` }); }
    setBusy(false);
  }

  return (
    <GameFrame id="party" title="The Party Floor" tag="Attendance is mandatory. Fun is also mandatory." tickets={props.tickets} R={props.R} busy={busy}
      verb="Roll" onOne={() => void go(1)} onFive={() => void go(Math.min(5, props.tickets))} onClose={props.onClose}
      result={result ? <ResultBanner k={result.k} tier={result.tier} words={result.words} note={result.note} /> : null}>
      <ol className="eg-laps" aria-label="Lap prizes">
        {PARTY_LAPS.map((_, i) => <li key={i} className={i < laps ? 'is-done' : i === laps ? 'is-next' : ''}>Lap {i + 1}<b>{lapLabel(i + 1)}</b></li>)}
      </ol>
      <div className="eg-party" role="img" aria-label={`Party animal on ${PARTY_SPACE[PARTY_LOOP[pos]!].name}, lap ${laps + 1}`}>
        {PARTY_LOOP.map((k, i) => { const c = ringCell(i); return (
          <div key={i} className={`eg-space eg-space--${k}${hit === i ? ' is-hit' : ''}`} style={{ gridRow: c.row, gridColumn: c.col }} title={`${PARTY_SPACE[k].name}: ${PARTY_SPACE[k].pays}`}>
            <img className="eg-space-art" src={SPACE_ART[k]} alt="" aria-hidden /><span className="eg-space-name">{PARTY_SPACE[k].name}</span>
            {pos === i ? <span className="eg-pawn" aria-hidden /> : null}
          </div>); })}
        <div className="eg-party-mid">
          <div className={`eg-die${shaking ? ' is-shaking' : ''}`} aria-label={face ? `Rolled ${face}` : 'Die'}>{shaking ? '?' : face ?? '·'}</div>
          <p className="eg-party-hint">Every space pays · pass The Speech for a lap prize</p>
        </div>
      </div>
    </GameFrame>
  );
}
export default PartyFloorGame;
