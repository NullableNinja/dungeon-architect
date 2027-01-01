// K1, M3 Enterprise shell: opening (settle, welcome back, a bad save), the clock, actions and saves over H1's engine.
import { describe, expect, it } from 'vitest';
import { newEnterprise } from '../../../enterprise/engine/enterprise';
import { ENTERPRISE_KEY } from '../../../enterprise/engine/save';
import type { KV } from '../store';
import { WELCOME_AFTER_S, applyEnterprise, openEnterprise, peekEnterprise, resumeEnterprise, saveEnterprise, tick } from './store';

const memKV = (): KV & { map: Map<string, string> } => { const map = new Map<string, string>(); return { map, getItem: k => map.get(k) ?? null, setItem: (k, v) => { map.set(k, v); }, removeItem: k => { map.delete(k); } }; };
const T0 = 1_800_000_000_000;
const first = (s: ReturnType<typeof newEnterprise>) => Object.keys(s.econ.ops)[0]!;

describe('the Enterprise store', () => {
  it('a first open is a new company, no welcome, no note; a bad save opens fresh with a note', () => {
    const kv = memKV();
    const o = openEnterprise(kv, T0);
    expect(o.welcome).toBeNull(); expect(o.failed).toBeUndefined(); expect(o.state.lastSettled).toBe(T0);
    kv.setItem(ENTERPRISE_KEY, '{nope');
    expect(openEnterprise(kv, T0)).toMatchObject({ welcome: null, failed: true });
  });
  it('the first business runs by a tap, pays when its batch ends, and saves round-trip', () => {
    const kv = memKV();
    let s = newEnterprise(T0); const id = first(s);
    const r = applyEnterprise(s, { t: 'tap', id }, T0);
    expect(r.ok).toBe(true); s = r.state;
    const later = tick(s, T0 + 60_000);
    expect(later.econ.cash).toBeGreaterThan(s.econ.cash);
    saveEnterprise(kv, later);
    expect(peekEnterprise(kv)).toEqual(later);
  });
  it('a refused action keeps the state and says why', () => {
    const s = newEnterprise(T0), id = Object.keys(s.econ.ops)[5]!;
    const r = applyEnterprise(s, { t: 'hire', id }, T0);
    expect(r.ok).toBe(false);
    expect(r.state).toBe(s);
    if (!r.ok) expect(r.reason.length).toBeGreaterThan(0);
  });
  it('welcome back only after more than a minute away, with what was earned; 8 h at most', () => {
    const kv = memKV();
    let s = newEnterprise(T0); const id = first(s);
    // A supervisor keeps the first business going while away (give the company enough to hire one).
    s = { ...s, econ: { ...s.econ, cash: 1e9 } };
    s = applyEnterprise(s, { t: 'buy', id, count: 1 }, T0).state;
    s = applyEnterprise(s, { t: 'hire', id }, T0).state;
    expect(s.econ.ops[id]!.auto).toBe(true);
    saveEnterprise(kv, s);
    expect(openEnterprise(kv, T0 + WELCOME_AFTER_S * 1000).welcome).toBeNull();
    const back = openEnterprise(kv, T0 + 5 * 60_000);
    expect(back.welcome).toMatchObject({ awaySeconds: 300, countedSeconds: 300, capped: false });
    expect(back.welcome!.lines.map(l => l.id)).toEqual([id]);
    expect(back.welcome!.earned).toBeGreaterThan(0);
    expect(back.state.econ.cash).toBeCloseTo(s.econ.cash + back.welcome!.earned, 6);
    const long = resumeEnterprise(s, T0 + 20 * 3600_000);
    expect(long.welcome).toMatchObject({ capped: true, countedSeconds: 8 * 3600 });
  });
  it('a clock rewind pays nothing and moves nothing', () => {
    const s = newEnterprise(T0);
    expect(tick(s, T0 - 5_000)).toBe(s);
    expect(resumeEnterprise(s, T0 - 5_000)).toEqual({ state: s, welcome: null });
  });
});
