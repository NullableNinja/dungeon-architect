// Live events, stream E3b (doc 72 §4–§5.4): the rotation mini-games' engine rules. Honest draws (tier first, the
// presentation only shows it), the printed table's odds, determinism on each game's own stream, repair, and the
// Auditor, Casual Friday and Petty Cash hooks.
import { describe, expect, it } from 'vitest';
import {
  AUDITOR, GAMES, PARTY_LOOP, PRIZE_TABLE, RECEIPT, SURPLUS_TABLE, SURPLUS_WHEEL, WHEEL, auditorAfterLand, auditorFaces, budgetWheel,
  canRainCheck, casualFridayLive, cornerTiles, dealCard, dealReels, drawTier, expenseReports, flashWindow, freePullReady, gameFor,
  multiplierCost, noteCasualFridayPlay, partyFloor, pettyCashEventGrant, placeAuditor, repairAuditor, repairCasualFriday, repairGames,
  startRainCheck, stubEnvelope, sumGrants, vending, type GameCtx, type PrizeTier,
} from '../src/v04/engine/liveEvents/events';
import { createRng } from '../src/engine/rng';

const ctx = (over: Partial<GameCtx> = {}): GameCtx => ({ companySeed: 'seed-e3b', instance: 'office_party@1', localDay: 20460, flashes: [], ...over });
const TIERS: PrizeTier[] = ['small', 'medium', 'large', 'jackpot'];
const goldOf = (t: PrizeTier) => PRIZE_TABLE[t].goldR;

/** Play `n` times from fresh; returns every result. */
function playMany<S extends { instance: string; plays: number }>(g: { init(c: GameCtx): S; play(s: S, c: GameCtx): { s: S; play: unknown; grants: unknown[] } }, n: number, c = ctx()) {
  let s = g.init(c); const out = [];
  for (let i = 0; i < n; i += 1) { const r = g.play(s, c); s = r.s; out.push(r); }
  return out as { s: S; play: any; grants: any[] }[];
}

describe('the shared prize table', () => {
  it('has no blanks, sums to 1, and pays 0.0995 R a play (doc 72 rounds it to 0.099)', () => {
    const p = TIERS.reduce((a, t) => a + PRIZE_TABLE[t].p, 0);
    expect(p).toBeCloseTo(1, 9);
    expect(TIERS.reduce((a, t) => a + PRIZE_TABLE[t].p * goldOf(t), 0)).toBeCloseTo(0.0995, 6);
  });
  it('draws each tier at its printed chance (100k draws, ±0.6 pp)', () => {
    const rng = createRng('tbl', 'x'); const n: Record<string, number> = {};
    for (let i = 0; i < 100_000; i += 1) { const t = drawTier(rng); n[t] = (n[t] ?? 0) + 1; }
    for (const t of TIERS) expect(Math.abs(n[t]! / 100_000 - PRIZE_TABLE[t].p)).toBeLessThan(0.006);
  });
});

describe('Expense Reports', () => {
  it('deals exactly one triple, of the drawn tier, and only pairs elsewhere', () => {
    for (const t of TIERS) for (let k = 0; k < 50; k += 1) {
      const card = dealCard(t, createRng('card', `${t}:${k}`));
      expect(card.boxes).toHaveLength(9);
      const counts = TIERS.map((x) => card.boxes.filter((b) => b === x).length);
      expect(counts.filter((c) => c === 3)).toHaveLength(1);
      expect(card.boxes.filter((b) => b === t)).toHaveLength(3);
      expect(card.win.every((i) => card.boxes[i] === t)).toBe(true);
    }
  });
  it('pays the tier it shows; same seed and play index, same card', () => {
    const a = playMany(expenseReports, 200), b = playMany(expenseReports, 200);
    expect(a.map((r) => r.play)).toEqual(b.map((r) => r.play));
    for (const r of a) { expect(r.grants).toHaveLength(1); expect(r.grants[0].tier).toBe(r.play.tier); expect(r.grants[0].goldR).toBe(goldOf(r.play.tier)); }
    expect(RECEIPT.jackpot.id).toBe('seal');
  });
  it('a new instance starts a new count', () => {
    const [r] = playMany(expenseReports, 1);
    const next = expenseReports.play(r!.s, ctx({ instance: 'performance_review@9' }));
    expect(next.s).toEqual({ instance: 'performance_review@9', plays: 1 });
  });
});

describe('The Party Floor', () => {
  it('has 20 spaces with The Speech at START', () => { expect(PARTY_LOOP).toHaveLength(20); expect(PARTY_LOOP[0]).toBe('speech'); });
  it('every roll pays something, and the hops agree with the state', () => {
    const rs = playMany(partyFloor, 2000);
    let pos = 0, laps = 0;
    for (const r of rs) {
      expect(r.grants.length).toBeGreaterThan(0);
      expect(r.play.moves[0].kind).toBe('roll');
      for (const m of r.play.moves) {
        expect(m.from).toBe(pos);
        const steps = m.kind === 'conga' ? 3 : m.face; expect(steps).toBeGreaterThanOrEqual(1); expect(steps).toBeLessThanOrEqual(6);
        expect(m.to).toBe((pos + steps) % 20); expect(m.land).toBe(PARTY_LOOP[m.to]);
        laps += m.lapsPassed.length; pos = m.to;
      }
      expect(r.s.pos).toBe(pos); expect(r.s.laps).toBe(laps);
    }
  });
  it('a ticket averages about one mini-game play of gold: a week of 15–40 rolls 0.06–0.12 R, long run 0.08–0.12 R', () => {
    const avg = (n: number) => { let g = 0; for (let k = 0; k < 300; k += 1) g += sumGrants(playMany(partyFloor, n, ctx({ companySeed: `pf-${k}` })).flatMap((r) => r.grants)).goldR; return g / (300 * n); };
    for (const n of [15, 40]) { expect(avg(n)).toBeGreaterThan(0.06); expect(avg(n)).toBeLessThan(0.12); }
    const long = sumGrants(playMany(partyFloor, 20_000).flatMap((r) => r.grants)).goldR / 20_000;
    expect(long).toBeGreaterThan(0.08); expect(long).toBeLessThan(0.12);
  });
  it('lap prizes rise over five laps, then pay Large', () => {
    const rs = playMany(partyFloor, 200);
    const lap = (n: number) => rs.flatMap((r) => r.grants).find((g) => g.source === `party_floor:lap${n}`);
    expect(lap(1).tier).toBe('medium'); expect(lap(2).tier).toBe('large'); expect(lap(4).swag).toBe(2); expect(lap(5).tier).toBe('jackpot'); expect(lap(6).tier).toBe('large'); expect(lap(9).tier).toBe('large');
  });
  it('is deterministic per play and repairs', () => {
    expect(playMany(partyFloor, 50).map((r) => r.play)).toEqual(playMany(partyFloor, 50).map((r) => r.play));
    expect(partyFloor.repair({ instance: 'x', plays: 3, pos: 47, laps: -2 })).toEqual({ instance: 'x', plays: 3, pos: 7, laps: 0 });
    expect(partyFloor.repair('junk')).toBeUndefined();
  });
});

describe('The Budget Wheel', () => {
  it('20 segments; each tier\'s arcs sum to its printed chance', () => {
    expect(WHEEL).toHaveLength(20);
    expect(WHEEL.at(-1)!.to).toBeCloseTo(1, 9);
    for (const t of TIERS) expect(WHEEL.filter((s) => s.tier === t).reduce((a, s) => a + s.to - s.from, 0)).toBeCloseTo(PRIZE_TABLE[t].p, 9);
  });
  it('the Year-end surplus has fewer, bigger segments and the same expected gold', () => {
    expect(SURPLUS_WHEEL.length).toBeLessThan(WHEEL.length);
    const ev = (Object.keys(SURPLUS_TABLE) as PrizeTier[]).reduce((a, t) => a + SURPLUS_TABLE[t as 'small'].p * goldOf(t), 0);
    expect(ev).toBeCloseTo(0.0995, 6);
    expect(Math.max(...SURPLUS_WHEEL.map((s) => s.to - s.from))).toBeGreaterThan(Math.max(...WHEEL.map((s) => s.to - s.from)));
  });
  it('stops inside a segment of the drawn tier, off the edges', () => {
    for (const lastDay of [false, true]) for (const r of playMany(budgetWheel, 500, ctx({ lastDay, instance: 'budget_season@3' }))) {
      const segs = lastDay ? SURPLUS_WHEEL : WHEEL; const g = segs[r.play.segment]!;
      expect(r.play.ring).toBe(lastDay ? 'surplus' : 'inner');
      expect(g.tier).toBe(r.play.tier);
      expect(r.play.stop).toBeGreaterThan(g.from); expect(r.play.stop).toBeLessThan(g.to);
      expect(r.grants[0].tier).toBe(r.play.tier);
    }
  });
});

describe('The Vending Machine', () => {
  it('reels show the tier: triples for Medium and up, a pair for Small', () => {
    for (let k = 0; k < 300; k += 1) for (const t of TIERS) {
      const { reels } = dealReels(t, createRng('reels', `${t}:${k}`));
      const distinct = new Set(reels).size;
      if (t === 'small') expect(distinct).toBe(2); else expect(distinct).toBe(1);
    }
    expect(dealReels('jackpot', createRng('a')).reels).toEqual(['briefcase', 'briefcase', 'briefcase']);
  });
  it('keeps one machine across events, and one free pull a day only during Casual Friday', () => {
    const off = ctx(), on = ctx({ flashes: ['casual_friday'] });
    expect(freePullReady(undefined, off)).toBe(false);
    expect(freePullReady(undefined, on)).toBe(true);
    const r = vending.pull(undefined, on, true);
    expect(r.s.instance).toBe('break_room'); expect(r.play.free).toBe(true);
    expect(freePullReady(r.s, on)).toBe(false);
    expect(freePullReady(r.s, ctx({ flashes: ['casual_friday'], localDay: on.localDay + 1 }))).toBe(true);
    const paid = vending.play(r.s, ctx({ instance: 'shred_week@4' }));
    expect(paid.s.plays).toBe(2);
    expect(vending.repair({ plays: 2, freeDays: [1, 'x', 3] })).toEqual({ instance: 'break_room', plays: 2, freeDays: [1, 3] });
  });
});

describe('the Auditor', () => {
  const size = 30;
  it('walks 1–3 tiles after a roll that misses him', () => {
    let a = placeAuditor('s', 'performance_review@2', 'raid-1', size);
    for (let i = 0; i < 300; i += 1) {
      const miss = (a.pos + 5) % size;
      const step = auditorAfterLand(a, miss, size, 's', 'performance_review@2');
      expect(step.caught).toBe(false); expect(step.path.length).toBeGreaterThanOrEqual(1); expect(step.path.length).toBeLessThanOrEqual(3);
      expect(step.a.pos).toBe((a.pos + step.path.length) % size); a = step.a;
    }
  });
  it('a catch is a Write-up: 60 BP, he flees 6–12 and drops 2 receipts off START, corners and the party', () => {
    for (let k = 0; k < 200; k += 1) {
      const a = placeAuditor('s', 'pr@2', `raid-${k}`, size);
      const step = auditorAfterLand(a, a.pos, size, 's', 'pr@2');
      expect(step.caught).toBe(true);
      expect(step.grants).toEqual([{ source: 'auditor:write_up', bp: AUDITOR.writeUpBp }]);
      expect(step.path.length).toBeGreaterThanOrEqual(6); expect(step.path.length).toBeLessThanOrEqual(12);
      expect(step.drops).toHaveLength(2);
      for (const d of step.drops) { expect(cornerTiles(size)).not.toContain(d); expect(d).not.toBe(a.pos); }
      expect(step.a.writeUps).toBe(1);
    }
  });
  it('the hot-face read names the faces that catch him; repair keeps a good state only', () => {
    const a = { raid: 'r', pos: 10, n: 0, writeUps: 0 };
    expect(auditorFaces(a, 6, size)).toEqual([4]);
    expect(auditorFaces(a, 2, size)).toEqual([]);
    expect(repairAuditor({ raid: 'r', pos: 4.7, n: -1 })).toEqual({ raid: 'r', pos: 4, n: 0, writeUps: 0 });
    expect(repairAuditor(null)).toBeUndefined();
  });
});

describe('Casual Friday', () => {
  it('halves the ×5 Multiplier to 2 Red Tape, ×2 unchanged', () => {
    expect(multiplierCost(5, [])).toBe(4); expect(multiplierCost(5, ['casual_friday'])).toBe(2);
    expect(multiplierCost(2, ['casual_friday'])).toBe(1); expect(multiplierCost(1, ['casual_friday'])).toBe(0);
  });
  it('the scheduled window and a Rain Check (once, only if unplayed, before Monday)', () => {
    const wk = 1000, sched = flashWindow(wk, { day: 4, hour: 18, hours: 48 });
    expect(sched).toEqual({ start: wk + 114, end: wk + 162 });
    expect(casualFridayLive(undefined, sched, wk + 120)).toBe(true);
    expect(casualFridayLive(undefined, sched, wk + 162)).toBe(false);
    expect(canRainCheck(undefined, 7, sched, wk + 100, wk + 168)).toBe(false); // before it starts
    expect(canRainCheck(undefined, 7, sched, wk + 163, wk + 168)).toBe(true);
    expect(canRainCheck(undefined, 7, sched, wk + 168, wk + 168)).toBe(false); // the week is over
    const played = noteCasualFridayPlay(undefined, 7, sched, wk + 130);
    expect(canRainCheck(played, 7, sched, wk + 163, wk + 168)).toBe(false);
    const rc = startRainCheck(undefined, 7, wk + 165);
    expect(casualFridayLive(rc, sched, wk + 165 + 47)).toBe(true);
    expect(canRainCheck(rc, 7, sched, wk + 166, wk + 168)).toBe(false);
    expect(repairCasualFriday({ week: 7, played: true, rain: { start: 1, end: 49 } })).toEqual({ week: 7, played: true, rain: { start: 1, end: 49 } });
    expect(repairCasualFriday({ week: 'x' })).toBeUndefined();
  });
});

describe('the Petty Cash move', () => {
  it('during an event exactly one envelope holds a stub; none outside events', () => {
    for (let k = 0; k < 100; k += 1) {
      const key = `raid-seed-${k}`;
      const got = [0, 1, 2].map((p) => pettyCashEventGrant(key, p, true).length);
      expect(got.reduce((a, b) => a + b, 0)).toBe(1);
      expect(got[stubEnvelope(key)]).toBe(1);
      expect([0, 1, 2].every((p) => pettyCashEventGrant(key, p, false).length === 0)).toBe(true);
    }
  });
});

describe('registry and save', () => {
  it('picks the week\'s game, falling back to the Vending Machine', () => {
    expect(gameFor('office_party')).toBe('party_floor'); expect(gameFor('all_hands')).toBe('party_floor');
    expect(gameFor('performance_review')).toBe('expense_reports'); expect(gameFor('budget_season')).toBe('budget_wheel');
    expect(gameFor('shred_week')).toBe('vending'); expect(gameFor(null)).toBe('vending');
    expect(Object.keys(GAMES).sort()).toEqual(['budget_wheel', 'expense_reports', 'party_floor', 'vending']);
  });
  it('repairs the games slice (absent stays absent) and round-trips through JSON', () => {
    expect(repairGames(undefined)).toBeUndefined(); expect(repairGames({})).toBeUndefined();
    const s = { party_floor: playMany(partyFloor, 9).at(-1)!.s, vending: vending.pull(undefined, ctx(), false).s, junk: 1, budget_wheel: 'bad' };
    const fixed = repairGames(JSON.parse(JSON.stringify(s)));
    expect(fixed).toEqual({ party_floor: s.party_floor, vending: s.vending });
  });
  it('a play never uses the raid\'s stream (streams are namespaced ev:<instance>:<game>:<n>)', () => {
    // Same inputs, same outcome, regardless of any other RNG use in between.
    const a = expenseReports.play(expenseReports.init(ctx()), ctx());
    createRng('seed-e3b', 'default').nextFloat();
    expect(expenseReports.play(expenseReports.init(ctx()), ctx())).toEqual(a);
  });
});
