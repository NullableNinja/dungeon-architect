/**
 * H1 fh-h1-018 (the lead: "implement S5's seam"): the district's view and actions on the real Enterprise engine
 * (src/enterprise/engine), in S5's types (model.ts), so the shell swaps `fromSim` / `simActions` / `awayFromSim` for
 * these without touching a component.
 * - The view is S5's `fromSim` of the engine's economy settled to `now` (reading never changes the state).
 * - Actions call the engine at the clock's time (each settles first); a refusal leaves the state as it was.
 * - The away view settles through the engine (one rule online and away, capped) and splits what it paid by business.
 */
import { ENTERPRISE, advance, businessIds, businessName } from '../sim/economy';
import { buy, hire, restart, settle, tap } from '../engine/enterprise';
import type { Act, Enterprise } from '../engine/types';
import { fromSim, type AwayView, type BuyMode, type DistrictActions, type DistrictView } from './model';

/** The district as the player sees it at `now`. */
export const fromEngine = (s: Enterprise, mode: BuyMode, now: number): DistrictView => fromSim(settle(s, now).state.econ, mode);

/** The district's actions on the engine, at the clock's time. */
export function engineActions(get: () => Enterprise, set: (s: Enterprise) => void, now: () => number = Date.now): DistrictActions {
  const apply = (r: Act) => { if (r.ok) set(r.state); };
  return {
    // The view's buy: ×1 and ×10 buy exactly that many (refused if unaffordable); Max buys what the balance allows.
    buy: (id, mode) => apply(buy(get(), id, mode, now())),
    run: id => apply(tap(get(), id, now())),
    hire: id => apply(hire(get(), id, now())),
    restart: () => apply(restart(get(), now())),
  };
}

/** Settle the time away through the engine and describe it for the Welcome-back sheet. */
export function awayFromEngine(s: Enterprise, now: number): { state: Enterprise; view: AwayView } {
  const r = settle(s, now), e = s.econ;
  const lines: AwayView['lines'] = [];
  for (const id of businessIds()) {
    const o = e.ops[id]!;
    if (o.level <= 0 || !o.running) continue;
    // What this business alone earned over the counted time (the others paused; payouts don't depend on their batches).
    const only = { ...e, ops: Object.fromEntries(Object.entries(e.ops).map(([k, v]) => [k, k === id ? v : { ...v, running: false }])) };
    const earned = advance(only, r.seconds).earned;
    if (earned > 0) lines.push({ id, name: businessName(id), earned, how: o.auto ? 'supervised' : 'finished' });
  }
  const awaySeconds = Math.max(0, (now - s.lastSettled) / 1000);
  return { state: r.state, view: { awaySeconds, countedSeconds: r.seconds, capped: r.capped, capHours: ENTERPRISE.offlineCapHours, earned: r.earned, lines: lines.sort((a, b) => b.earned - a.earned) } };
}
