// H1 fh-h1-017 (M3, DA-058/059/060): the Dungeon Enterprise engine: Q2's economy (src/enterprise/sim/economy.ts, with
// its own tests and pacing guards) under a wall-clock layer: settle to a game time, the away cap, clock rewinds, one
// checkpoint, actions that settle first, a checked save, and isolation from every other mode.
import { describe, expect, it } from 'vitest';
// @ts-ignore -- Node built-ins (the isolation test reads the engine's own sources)
import { readdirSync, readFileSync } from 'node:fs';
import { ENTERPRISE, advance, batchPay, businessIds, cycleAt, def, investorOffer as offerOf } from '../sim/economy';
import { buy, hire, investorOffer, newEnterprise, restart, settle, tap } from './enterprise';
import { readEnterprise, serializeEnterprise } from './save';
import type { Enterprise } from './types';

const T0 = 1_000_000;
const sec = (n: number) => n * 1000;
const [first, second] = businessIds() as [string, string];
const rich = (s: Enterprise, cash = 1e9): Enterprise => ({ ...s, econ: { ...s.econ, cash } });

describe('the wall-clock layer', () => {
  it('a new company is Q2\'s fresh economy at a game time', () => {
    const s = newEnterprise(T0);
    expect(s.lastSettled).toBe(T0);
    expect(s.econ.cash).toBe(ENTERPRISE.openingCash);
    expect(s.econ.ops[first]!.level).toBe(1);
  });
  it('settling pays exactly what Q2\'s advance pays for the same seconds', () => {
    const s = hire(rich(newEnterprise(T0)), first, T0).state;
    const r = settle(s, T0 + sec(95));
    expect(r.earned).toBeCloseTo(advance(s.econ, 95).earned);
    expect(r.seconds).toBe(95);
    expect(r.state.lastSettled).toBe(T0 + sec(95));
    const stepped = [20, 40, 60, 80, 95].reduce((x, k) => settle(x, T0 + sec(k)).state, s);
    expect(stepped.econ.cash).toBeCloseTo(r.state.econ.cash);
  });
  it('away time is capped; the checkpoint still moves once; reopening at the same instant adds nothing', () => {
    const s = hire(rich(newEnterprise(T0)), first, T0).state;
    const far = T0 + sec(ENTERPRISE.offlineCapHours * 3600 * 3);
    const r = settle(s, far);
    expect(r.seconds).toBe(ENTERPRISE.offlineCapHours * 3600);
    expect(r.capped).toBe(true);
    expect(r.state.lastSettled).toBe(far);
    const again = settle(r.state, far);
    expect(again.earned).toBe(0); expect(again.state).toBe(r.state);
  });
  it('a clock rewind pays nothing and never moves the checkpoint back; recovery pays once', () => {
    const s = settle(hire(rich(newEnterprise(T0)), first, T0).state, T0 + sec(100)).state;
    const back = settle(s, T0 + sec(10));
    expect(back.earned).toBe(0); expect(back.state).toBe(s);
    expect(settle(back.state, T0 + sec(160)).seconds).toBe(60);
    expect(settle(s, Number.NaN).state).toBe(s);
  });
  it('a tap runs one batch that pays when it ends; actions settle first and refuse with Q2\'s reason, unchanged', () => {
    const s = newEnterprise(T0);
    const t = tap(s, first, T0);
    expect(t.ok).toBe(true);
    const again = tap(t.state, first, T0 + 10);
    expect(again.ok).toBe(false); expect(again.state).toBe(t.state);
    if (!again.ok) expect(again.reason).toBe('Already producing.');
    const c = cycleAt(first, 1);
    const done = settle(t.state, T0 + sec(c * 3)).state;
    expect(done.econ.cash).toBeCloseTo(ENTERPRISE.openingCash + batchPay(done.econ, first));
    expect(done.econ.ops[first]!.running).toBe(false);
    const poor = hire(s, first, T0);
    expect(poor.ok).toBe(false); expect(poor.state).toBe(s);
    // Buying settles the batch in flight first: its pay is spendable in the same action.
    const need = ENTERPRISE.openingCash + batchPay(s.econ, first);
    const mid = buy(t.state, first, 1, T0 + sec(c));
    expect(mid.ok).toBe(need >= def(first).base * ENTERPRISE.growth);
  });
  it('buy takes a count or the max', () => {
    const s = rich(newEnterprise(T0), 1e6);
    const one = buy(s, second, 1, T0);
    expect(one.ok && one.state.econ.ops[second]!.level).toBe(1);
    const max = buy(s, first, 'max', T0);
    expect(max.ok).toBe(true);
    expect(max.state.econ.cash).toBeLessThan(def(first).base * ENTERPRISE.growth ** max.state.econ.ops[first]!.level);
    expect(buy(s, 'nope', 1, T0).ok).toBe(false);
    expect(buy(newEnterprise(T0), second, 'max', T0).ok).toBe(false);
  });
});

describe('investors (DA-059, DA-060)', () => {
  it('the offer is Q2\'s, read after settling; a restart keeps only the DA-060 fields and bumps the checkpoint once', () => {
    const s: Enterprise = { ...newEnterprise(T0), econ: { ...newEnterprise(T0).econ, earned: ENTERPRISE.investorAt * 16, lifetime: ENTERPRISE.investorAt * 16, cash: 5e9 } };
    expect(investorOffer(s, T0)).toEqual(offerOf(s.econ));
    const r = restart(s, T0 + 5);
    expect(r.ok).toBe(true);
    expect(r.state.econ.investors).toBe(offerOf(s.econ).gain);
    expect(r.state.econ.cash).toBe(ENTERPRISE.openingCash);
    expect(r.state.econ.lifetime).toBeCloseTo(s.econ.lifetime);
    expect(r.state.econ.restarts).toBe(1);
    expect(r.state.lastSettled).toBe(T0 + 5);
    const twice = restart(r.state, T0 + 6);
    expect(twice.ok).toBe(false); expect(twice.state).toBe(r.state); // the same earnings can't be offered twice
  });
  it('the engine touches no other mode: no imports from Defense, Expeditions or the live game, and no Gold in code', () => {
    const dir = new URL('.', import.meta.url).pathname;
    for (const f of readdirSync(dir).filter((x: string) => x.endsWith('.ts') && !x.endsWith('.test.ts'))) {
      const src: string = readFileSync(dir + f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
      const imports = [...src.matchAll(/from '([^']+)'/g)].map(m => m[1]!);
      expect(imports.filter(i => !i.startsWith('./') && i !== '../sim/economy'), f).toEqual([]);
      expect(src, f).not.toMatch(/\bgold\b/i);
    }
  });
});

describe('saves', () => {
  const played = () => settle(hire(rich(newEnterprise(T0)), first, T0).state, T0 + sec(30)).state;
  it('round-trips; a broken, newer or mis-shaped save reads as null with a reason, never throwing', () => {
    const s = played();
    expect(readEnterprise(serializeEnterprise(s)).state).toEqual(s);
    expect(readEnterprise('').failure).toBe('empty');
    expect(readEnterprise('{').failure).toBe('corrupt');
    expect(readEnterprise(JSON.stringify({ ...s, v: 99 })).failure).toBe('version');
    const bad = (econ: object) => readEnterprise(JSON.stringify({ ...s, econ: { ...s.econ, ...econ } })).failure;
    expect(bad({ cash: -1 })).toBe('shape');
    expect(bad({ cash: 'x' })).toBe('shape');
    expect(bad({ investors: 1.5 })).toBe('shape');
    expect(bad({ ops: { ...s.econ.ops, nope: { level: 1, auto: false, running: false, progress: 0 } } })).toBe('shape');
    expect(bad({ ops: { ...s.econ.ops, [first]: { level: ENTERPRISE.maxLevel + 1, auto: false, running: false, progress: 0 } } })).toBe('shape');
    for (let k = 0; k < 120; k++) expect(() => readEnterprise(serializeEnterprise(s).slice(0, k * 9))).not.toThrow();
  });
  it('a save missing a business added later reads with it closed', () => {
    const s = newEnterprise(T0);
    const last = businessIds().at(-1)!;
    const { [last]: _gone, ...rest } = s.econ.ops;
    const r = readEnterprise(JSON.stringify({ ...s, econ: { ...s.econ, ops: rest } })).state!;
    expect(r.econ.ops[last]).toEqual({ level: 0, auto: false, running: false, progress: 0 });
  });
});
