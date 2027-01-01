/**
 * S5, M3: the district seam over H1's Enterprise engine (docs/105; src/enterprise/engine), replacing the Q2-model stub for
 * the shell. Same DistrictView / DistrictActions / AwayView types, so no component changes. The engine holds the wall
 * clock (`lastSettled`); every read and action settles to `now` first, exactly as the engine's own actions do.
 */
import { ENTERPRISE, advance, businessIds, businessName } from '../sim/economy';
import { buy, hire, restart, settle, tap } from '../engine/enterprise';
import type { Act, Enterprise } from '../engine/types';
import { fromSim, type AwayView, type BuyMode, type DistrictActions, type DistrictView } from './model';

/** The district as it stands at `now` (pure: the engine's state settled to `now`, not saved). */
export const fromEngine = (s: Enterprise, mode: BuyMode, now: number): DistrictView => fromSim(settle(s, now).state.econ, mode);

/** The district's actions through the engine. Each settles first; a refusal leaves the state as it was (nothing is set). */
export function engineActions(get: () => Enterprise, set: (s: Enterprise) => void, now: () => number = Date.now): DistrictActions {
  const apply = (r: Act) => { if (r.ok) set(r.state); };
  return {
    buy: (id, mode) => apply(buy(get(), id, mode, now())),
    run: id => apply(tap(get(), id, now())),
    hire: id => apply(hire(get(), id, now())),
    restart: () => apply(restart(get(), now())),
  };
}

/**
 * Settle the time since the last settlement and describe it for the Welcome-back sheet. Each business's line is what it
 * earned on its own over the counted time (earnings don't depend on other businesses running), so the lines add up to
 * exactly what the engine paid.
 */
export function awayFromEngine(s: Enterprise, now: number): { state: Enterprise; view: AwayView } {
  const r = settle(s, now), e0 = s.econ, awaySeconds = Math.max(0, (now - s.lastSettled) / 1000);
  const lines: AwayView['lines'] = [];
  if (r.seconds > 0) for (const id of businessIds()) {
    const o = e0.ops[id]!;
    if (o.level <= 0 || !o.running) continue;
    const alone = { ...e0, ops: Object.fromEntries(Object.entries(e0.ops).map(([k, v]) => [k, k === id ? { ...v } : { ...v, running: false }])) };
    const earned = advance(alone, r.seconds).earned;
    if (earned > 0) lines.push({ id, name: businessName(id), earned, how: o.auto ? 'supervised' : 'finished' });
  }
  return { state: r.state, view: { awaySeconds, countedSeconds: r.seconds, capped: r.capped, capHours: ENTERPRISE.offlineCapHours, earned: r.earned, lines: lines.sort((a, b) => b.earned - a.earned) } };
}
