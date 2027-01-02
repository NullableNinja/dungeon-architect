/**
 * S7: the Welcome-back card's place on the map (the lead's contract: the map owns when it shows, through presence.ts;
 * S5 owns the lines, `awayLines(awayFromSaves(kv, now))`, and the card, `AwayCard`). The card sits at the top of the map
 * in the page's flow, never over it: nothing pops up on its own. Close removes it; it does not come back until the next
 * return after an hour or more. A return with nothing to report shows no card.
 */
import type { ReactNode } from 'react';
import { AwayCard, type AwayLine } from '../../away';
import type { WorldFacts } from '../engine/world';
import { awayText } from './presence';

/** What the map gives a Welcome-back card: the time away, S5's lines (at least one), the world's facts, Close. */
export interface WelcomeProps { awayMs: number; lines: AwayLine[]; facts: WorldFacts; onClose: () => void }

/** The map's card: S5's AwayCard on S5's lines. */
export function WelcomeBack({ awayMs, lines, onClose }: WelcomeProps) {
  return <AwayCard awayMs={awayMs} lines={lines} onClose={onClose} />;
}

export function WelcomeSlot({ children }: { children: ReactNode }) {
  return <div className="wm-welcome" data-welcome>{children}</div>;
}

/** A plain stand-in (tests, or a host without S5's card): how long the player was away, and Close. Facts only. */
export function WelcomeStandIn({ awayMs, onClose }: WelcomeProps) {
  return <section className="wm-welcome-card" aria-labelledby="wm-welcome-h">
    <h2 id="wm-welcome-h">Welcome back</h2>
    <p>You were away {awayText(awayMs)}.</p>
    <button type="button" className="wm-welcome-close" onClick={onClose}>Close</button>
  </section>;
}
