// H1 fh-h1-018 (the lead): S5's district seam on the real engine: `fromEngine` / `engineActions` / `awayFromEngine`.
import { describe, expect, it } from 'vitest';
import { ENTERPRISE, levelsPrice } from '../sim/economy';
import { newEnterprise, settle, tap } from '../engine/enterprise';
import type { Enterprise } from '../engine/types';
import { fromSim } from './model';
import { awayFromEngine, engineActions, fromEngine } from './engineModel';

const T0 = 5_000_000;
const rich = (cash: number, s = newEnterprise(T0)): Enterprise => ({ ...s, econ: { ...s.econ, cash } });

describe('the district on the engine', () => {
  it('the view is S5\'s view of the engine\'s state settled to now (reading never changes the state)', () => {
    const s = tap(newEnterprise(T0), 'biz1', T0).state;
    const frozen = JSON.stringify(s);
    const now = T0 + 60_000;
    expect(fromEngine(s, 1, now)).toEqual(fromSim(settle(s, now).state.econ, 1));
    expect(JSON.stringify(s)).toBe(frozen);
  });
  it('actions go through the engine at the clock\'s time: buy ×1, ×10 and Max, run, hire, restart', () => {
    let s = rich(1e6), t = T0;
    const act = engineActions(() => s, n => { s = n; }, () => t);
    act.buy('biz1', 10);
    expect(s.econ.ops.biz1!.level).toBe(11);
    expect(s.econ.cash).toBeCloseTo(1e6 - levelsPrice('biz1', 1, 11));
    act.buy('biz2', 1); expect(s.econ.ops.biz2!.level).toBe(1);
    act.buy('biz1', 'max'); expect(s.econ.cash).toBeLessThan(levelsPrice('biz1', s.econ.ops.biz1!.level, s.econ.ops.biz1!.level + 1));
    t += 1000; act.run('biz2'); expect(s.econ.ops.biz2!.running).toBe(true); expect(s.lastSettled).toBe(t);
    const before = s; act.hire('biz12'); expect(s).toBe(before); // refused: unopened and unaffordable, nothing changes
    act.restart(); expect(s).toBe(before); // nothing on offer
    s = { ...s, econ: { ...s.econ, earned: ENTERPRISE.investorAt * 25 } };
    act.restart(); expect(s.econ.restarts).toBe(1); expect(s.econ.investors).toBeGreaterThan(0);
  });
  it('a buy the view shows as unaffordable does nothing', () => {
    let s = newEnterprise(T0);
    const act = engineActions(() => s, n => { s = n; }, () => T0);
    const before = s; act.buy('biz1', 10); act.buy('biz5', 'max');
    expect(s).toBe(before);
  });
  it('the Welcome-back view: lines add up to what the engine paid, capped at the limit', () => {
    let s = rich(1e7);
    const act = engineActions(() => s, n => { s = n; }, () => T0);
    act.hire('biz1'); act.buy('biz2', 10); act.hire('biz2'); act.buy('biz3', 1); act.run('biz3');
    const away = T0 + (ENTERPRISE.offlineCapHours + 3) * 3600 * 1000;
    const r = awayFromEngine(s, away);
    expect(r.state).toEqual(settle(s, away).state);
    expect(r.view.capped).toBe(true);
    expect(r.view.countedSeconds).toBe(ENTERPRISE.offlineCapHours * 3600);
    expect(r.view.awaySeconds).toBe((ENTERPRISE.offlineCapHours + 3) * 3600);
    expect(r.view.lines.reduce((t, l) => t + l.earned, 0)).toBeCloseTo(r.view.earned);
    expect(r.view.lines.find(l => l.id === 'biz3')?.how).toBe('finished');
    expect(r.view.lines.filter(l => l.how === 'supervised').map(l => l.id).sort()).toEqual(['biz1', 'biz2']);
  });
});
