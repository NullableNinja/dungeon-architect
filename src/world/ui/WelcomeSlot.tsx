/**
 * S7: the Welcome-back card's place on the map (the lead's contract: the map owns when it shows, through presence.ts;
 * S5 owns what it says: `WelcomeBackCard`, which reads its own lines). The card sits at the top of the map in the page's
 * flow, never over it: nothing pops up on its own. Close removes it; it does not come back until the next return after
 * an hour or more.
 */
import type { ReactNode } from 'react';
import type { Reader, WorldFacts } from '../engine/world';
import { awayText } from './presence';

/** What the map gives a Welcome-back card (S5's `WelcomeBackCard` takes exactly this and builds its own lines). */
export interface WelcomeProps { awayMs: number; facts: WorldFacts; onClose: () => void; /** The map's own store (the card reads the saves from it). */ kv?: Reader }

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
