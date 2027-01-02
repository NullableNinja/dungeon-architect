/**
 * S7: the Welcome-back card's place on the map, and a plain stand-in until S5's card lands (S5 builds the card; the map
 * decides where and when: presence.ts). The card sits at the top of the map in the page's flow, never over it: nothing
 * pops up on its own. Close removes it; it does not come back until the next return after an hour or more.
 */
import type { ReactNode } from 'react';
import type { WorldFacts } from '../engine/world';
import { awayText } from './presence';

/** What the map gives a Welcome-back card. */
export interface WelcomeProps { awayMs: number; facts: WorldFacts; onClose: () => void }

export function WelcomeSlot({ children }: { children: ReactNode }) {
  return <div className="wm-welcome" data-welcome>{children}</div>;
}

/** The stand-in: how long the player was away, and Close. Facts only. */
export function WelcomeStandIn({ awayMs, onClose }: WelcomeProps) {
  return <section className="wm-welcome-card" aria-labelledby="wm-welcome-h">
    <h2 id="wm-welcome-h">Welcome back</h2>
    <p>You were away {awayText(awayMs)}.</p>
    <button type="button" className="wm-welcome-close" onClick={onClose}>Close</button>
  </section>;
}
