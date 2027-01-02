/**
 * S7, M7: the region screen on H1's regions engine (src/regions/engine, over Q2's region model). Controlled by its host:
 * the Enterprise screen owns the live company and its save (EnterpriseApp keeps it in memory and saves it on its clock),
 * so the Regions tab reads the host's `state` and hands back the new state after a signing. Writing the save from here
 * would race the host's next save and lose the acquisition.
 * - The view is `regionView(state, now)`, re-read every second (overtakes open at the engine's settle).
 * - Tapping an open district asks `quoteFor(state, id, now)`; its effects text comes from the engine (Q2's constants),
 *   so nothing about DA-054's numbers is written in the UI.
 * - Sign calls `acquire(state, id, choice, now)`: on ok the host gets the new state; on a refusal the sheet shows the
 *   engine's reason and nothing is spent. Nothing here acquires on its own.
 */
import { useEffect, useMemo, useState } from 'react';
import type { Enterprise } from '../../enterprise/engine/types';
import { acquire, quoteFor, regionView } from '../engine/regions';
import { Regions } from './Regions';

export interface RegionsLiveProps {
  /** The host's live company (EnterpriseApp's state). */
  state: Enterprise;
  /** The company after a signing: the host keeps it and saves it as it saves any action. */
  onState: (next: Enterprise) => void;
  /** The game clock (ms); `Date.now` by default (tests pass their own). */
  now?: () => number;
  title?: string;
  /** K1's Regions tab: see `Regions` (a section in the host's flow, no header, no live region of its own). */
  embedded?: boolean;
  /** Status lines for the host's live region ("Signed: …", "Not signed: …"). */
  onSay?: (line: string) => void;
}

export function RegionsLive({ state, onState, now = Date.now, title, embedded, onSay }: RegionsLiveProps) {
  const [t, setT] = useState(now);
  useEffect(() => { const id = window.setInterval(() => setT(now()), 1000); return () => window.clearInterval(id); }, [now]);
  const view = useMemo(() => regionView(state, t), [state, t]);
  return <Regions view={view} title={title} embedded={embedded} onSay={onSay}
    quoteFor={id => quoteFor(state, id, now())}
    onAcquire={(id, choice) => { const r = acquire(state, id, choice, now()); if (r.ok) { onState(r.state); return; } return r.reason ?? 'It can\u2019t be signed right now.'; }} />;
}
