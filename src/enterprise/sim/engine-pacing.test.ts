// Q2 (M3): the lead's pacing targets, run against H1's built engine (src/enterprise/engine/enterprise.ts) through its
// wall-clock layer: every tap, level and supervisor goes through the engine's actions at a game time in ms, time passes
// only by `settle`, and each restart is the engine's `restart`. The same simulated player as economy.test.ts's guards;
// the two runs must agree exactly, so any rule the engine adds on top of the economy shows here as drift.
import { beforeAll, describe, expect, it } from 'vitest';
import { buy, hire, newEnterprise, restart, settle, tap } from '../engine/enterprise';
import { acquire } from '../../regions/engine/regions';
import type { Act, Enterprise } from '../engine/types';
import { ENTERPRISE, advance, type EnterpriseState, type Result } from './economy';
import { ACTIVE, playLoop, playLoops, type Driver, type LoopResult } from './player';

/** Drives the engine: holds the engine state and the game clock; the player only ever sees `E.econ`. */
function engineDriver(E0: Enterprise) {
  let E = E0, now = E0.lastSettled;
  const mine = (s: EnterpriseState) => { if (s !== E.econ) throw new Error('the player acted on a state the engine did not give it'); };
  const via = (f: (E: Enterprise, id: string, now: number) => Act) => (s: EnterpriseState, id: string): Result => {
    mine(s); const r = f(E, id, now); E = r.state; return r.ok ? { ok: true, state: E.econ } : { ok: false, reason: r.reason };
  };
  const driver: Driver = {
    tap: via(tap), hire: via(hire), buyOne: via((E, id, now) => buy(E, id, 1, now)),
    advance: (s, seconds) => { mine(s); now += Math.round(seconds * 1000); E = settle(E, now).state; return E.econ; },
    // M7: the engine overtakes by itself at every settle and action; a deed goes through src/regions' confirm.
    overtake: s => { mine(s); return s; },
    acquire: (s, id, choice = 'absorb') => { mine(s); const r = acquire(E, id, choice, now); E = r.state; return r.ok ? { ok: true, state: E.econ } : { ok: false, reason: r.reason }; },
  };
  return { driver, get E() { return E; }, get now() { return now; } };
}

function engineLoops(n: number): { loops: LoopResult[]; E: Enterprise; now: number } {
  const loops: LoopResult[] = [];
  let E = newEnterprise(0), now = 0;
  for (let i = 0; i < n; i++) {
    const run = engineDriver(E);
    const r = playLoop(E.econ, ACTIVE, { checkEvery: 60, maxSeconds: 4 * 3600, rule: 'double', driver: run.driver });
    loops.push(r);
    if (r.paysAt === null) break;
    const next = restart(run.E, run.now);
    if (!next.ok) break;
    E = next.state; now = run.now;
  }
  return { loops, E, now };
}

describe('Enterprise pacing through the engine\'s wall clock (H1\'s engine on Q2\'s economy)', () => {
  // M7: regions on. The engine overtakes at settle (H1 8b8c3ddcf) and deeds go through src/regions' confirm; the economy
  // player's runs, offers, events and end states must match exactly.
  let loops: LoopResult[] = [];
  beforeAll(() => { loops = engineLoops(8).loops; }, 60_000);
  const runs = () => loops.map(l => l.paysAt);
  it('the first investor restart comes at 45–90 minutes of active play (about 73)', () => {
    expect(runs()[0]).not.toBeNull();
    expect(runs()[0]! / 60).toBeGreaterThanOrEqual(45);
    expect(runs()[0]! / 60).toBeLessThanOrEqual(90);
  });
  it('eight runs in a row, all above 20 minutes, each at most 10% longer than the last (docs/103 L-16)', () => {
    expect(runs()).toHaveLength(8);
    runs().forEach((t, i) => {
      expect(t, `run ${i + 1}`).not.toBeNull();
      expect(t! / 60, `run ${i + 1}`).toBeGreaterThanOrEqual(20);
      if (i > 0) expect(t!, `run ${i + 1}`).toBeLessThanOrEqual(1.1 * runs()[i - 1]!); // docs/103 L-16
    });
  });
  it('no drift: the engine gives the same runs, offers and end states as the economy model', () => {
    const econ = playLoops(8, ACTIVE, { checkEvery: 60, maxSeconds: 4 * 3600, rule: 'double' });
    expect(runs()).toEqual(econ.map(l => l.paysAt));
    loops.forEach((l, i) => {
      // The engine opens regions inside settle, so its player logs no 'overtake:' event; the end state's regions carry it.
      const ev = (e: Record<string, number>) => Object.fromEntries(Object.entries(e).filter(([k]) => !k.startsWith('overtake:')));
      expect([l.investorsGained, l.multBefore, l.multAfter, ev(l.events)], `run ${i + 1}`).toEqual([econ[i]!.investorsGained, econ[i]!.multBefore, econ[i]!.multAfter, ev(econ[i]!.events)]);
      expect(l.end, `run ${i + 1}`).toEqual(econ[i]!.end);
    });
  }, 60_000);
  it('offline: 8 hours away pays what 8 hours of the economy pays; longer absences count 8 hours', () => {
    // At run 1's restart, with the supervisors the player had hired by then.
    const E: Enterprise = { v: 1, econ: loops[0]!.end, lastSettled: 0, seq: 0 };
    const eight = settle(E, 8 * 3600 * 1000), day = settle(E, 24 * 3600 * 1000);
    const model = advance(loops[0]!.end, ENTERPRISE.offlineCapHours * 3600);
    expect(eight.seconds).toBe(8 * 3600);
    expect(eight.capped).toBe(false);
    expect(eight.earned).toBe(model.earned);
    expect(eight.state.econ).toEqual(model.state);
    expect(day.capped).toBe(true);
    expect(day.seconds).toBe(8 * 3600);
    expect(day.earned).toBe(model.earned);
    // The value, against the run's own earnings (REPORT.md's ×15.4).
    expect(eight.earned / loops[0]!.end.earned).toBeGreaterThan(15);
    expect(eight.earned / loops[0]!.end.earned).toBeLessThan(16);
    // A fresh company earns nothing away: nothing runs without a tap or a supervisor.
    expect(settle(newEnterprise(0), 8 * 3600 * 1000).earned).toBe(0);
  });
});
