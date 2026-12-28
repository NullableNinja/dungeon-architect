// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { exitVouchers, hire, tavernRarities } from '../src/v04/engine/actions';
import { abandonRaid, dismissOutcome, finishRaid, startRaid } from '../src/v04/engine/raid';
import { postOf, stationedIn, dungeonOf } from '../src/v04/engine/dungeon';
import { decodeSave, encodeSave, repair } from '../src/v04/engine/save';
import { hireCost } from '../src/v04/engine/economy';
import { hireCostFor, promoteFee } from '../src/v04/engine/roster';
import { EXIT_INTERVIEW, PROMOTE } from '../src/v04/engine/data07';
import { setEconLiteR6 } from '../src/v04/engine/econ'; // Package B: these tests are about the v0.8 rule
import { isUnlocked } from '../src/v04/engine/unlocks';
import { arrange, simulatePacing, voucherCandidate } from '../src/v04/engine/simulate';
import { createRng } from '../src/engine/rng';
import { HiringBoard } from '../src/v04/ui/TavernScreen'; // v1.0 S3: monster hiring is the HiringBoard (the Mixer's Recruit; the Tavern is adventurers)
import { DungeonsScreen } from '../src/v04/ui/DungeonsScreen';
import { StatementDetails } from '../src/v04/ui/results/Statement'; // Package A 06
import { prefetchStatement } from '../src/v04/ui/DungeonsScreen'; // the Quarterly Statement is a lazy chunk (bundle budget)
beforeAll(async () => { await prefetchStatement(); }); // loaded once, it renders synchronously as before

/**
 * docs/36_RECRUITING_ECONOMY.md D1 and D2, approved by Tommy 2026-12-23 ("Approve the fee cut and Exit Interview"):
 * Merger fee base 150, and Exit Interview vouchers (25% per frontier win, hold 3, one free tavern hire each).
 */
const load = (name: string) => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
import { V2_ACTIVE } from './econGate';
// v0.36.1 (S3): this file tests the legacy Tavern board; Recruit tiers (live from v0.36.1) are tests/s3-recruit-tiers.test.tsx
import { afterAll as afterAllTiers, beforeAll as pinTiersOff } from 'vitest';
import { setFeature as setTiers } from '../src/v04/engine/features';
import { Outcome } from '../src/v04/ui/results/Statement';
import { oldPrices } from './fixtures/oldPrices'; // S3: flatHires is live
pinTiersOff(() => setTiers('recruitTiers', false));
afterAllTiers(() => setTiers('recruitTiers', null));
/** 8 h golden company: rank 4, dungeons 1–5 cleared, frontier dungeon 6, plenty of staff (hires cost gold). */
const mid = (): CompanyState => { const c = load('8h'); return { ...c, prefs: { ...c.prefs, autoEquip: false } }; }; // auto-equip off: speed only
const withRaids = (c: CompanyState, raids: number): CompanyState => ({ ...c, counters: { ...c.counters, raids } });
/** Start a raid on dungeon n at raid counter k and end it as a win (the roll only reads the raid's own seed). */
const winAt = (c: CompanyState, n: number, k: number) => finishRaid(startRaid(withRaids(dismissOutcome(c), k), n), true);
const awards = (c: CompanyState) => (c.lastOutcome?.exitVoucher ? 1 : 0);
const rolls = (c: CompanyState, k: number) => createRng(`${c.seed}:raid:${k}`, 'v08-exit-interview').nextFloat() < EXIT_INTERVIEW.chance;
/** Raid counters at which a fresh roll would (or would not) award, for company c. */
const counterWhere = (c: CompanyState, want: boolean) => { for (let k = 0; ; k++) if (rolls(c, k) === want) return k; };

describe('v0.8 recruiting D1: Merger fee base 150', () => {
  it.skipIf(V2_ACTIVE)('the fee is round(150 × 3^tier × 1.42^(rank − 1)); doc 36 §2 table', () => {
    expect(PROMOTE.feeBase).toBe(150);
    expect([promoteFee({ rank: 1 }, 'common'), promoteFee({ rank: 1 }, 'uncommon'), promoteFee({ rank: 1 }, 'rare')]).toEqual([150, 450, 1350]);
    expect([promoteFee({ rank: 2 }, 'common'), promoteFee({ rank: 3 }, 'common'), promoteFee({ rank: 3 }, 'rare'), promoteFee({ rank: 8 }, 'common')]).toEqual([213, 302, 2722, 1746]);
  });
});

// Package B Lite + R6 (docs/44 §8) moved Exit Interviews to 40% / hold 6 and adds a voucher a Merger; these tests are
// about the v0.8 rule (25% / hold 3), so they run on the old path. tests/pkgB-econ.test.tsx covers the new values.
let econWas = true;
beforeAll(() => { econWas = setEconLiteR6(false); });
afterAll(() => { setEconLiteR6(econWas); });
describe('v0.8 recruiting D2: Exit Interview', () => {
  it('a frontier win awards a voucher at about 25%, measured over 4,000 raid seeds', () => {
    const c = mid(), n = c.dungeons.length; // frontier dungeon 6
    let won = 0;
    const N = 4000;
    for (let k = 0; k < N; k++) won += awards(winAt(c, n, k));
    // 4,000 draws: standard error 0.68 points; ±2.5 points is more than 3.5 standard errors.
    expect(won / N).toBeGreaterThan(0.225);
    expect(won / N).toBeLessThan(0.275);
  }, 30_000);

  it('the roll comes from the raid seed: the same raid always gives the same answer, and it matches the documented key', () => {
    const c = mid(), n = c.dungeons.length;
    for (let k = 0; k < 40; k++) {
      const a = winAt(c, n, k), b = winAt(c, n, k);
      expect(a.exitVouchers ?? 0).toBe(b.exitVouchers ?? 0);
      expect(awards(a) === 1).toBe(rolls(c, k));
    }
    // Through a save round trip too: the reloaded company plays the same raid to the same voucher.
    const k = counterWhere(c, true);
    const reloaded = decodeSave(encodeSave(withRaids(c, k)));
    expect(finishRaid(startRaid(reloaded, n), true).exitVouchers).toBe(1);
  });

  it('the clearing win of a dungeon counts; the outcome reports the vouchers now held', () => {
    let c = mid();
    const n = c.dungeons.length;
    c = { ...c, dungeons: c.dungeons.map(d => (d.n === n ? { ...d, raidsWon: 99 } : d)) }; // the next win clears it
    const k = counterWhere(c, true);
    const out = winAt(c, n, k);
    expect(out.lastOutcome!.cleared).toBe(true);
    expect(out.exitVouchers).toBe(1);
    expect(out.lastOutcome!.exitVoucher).toBe(1);
  });

  it('replays of cleared dungeons never award one', () => {
    const c = arrange(mid(), 1);
    expect(dungeonOf(c, 1).cleared).toBe(true);
    for (let k = 0; k < 400; k++) {
      const out = winAt(c, 1, k);
      expect(out.lastOutcome!.won).toBe(true);
      expect(out.exitVouchers ?? 0).toBe(0);
    }
  });

  it('losses and Leaves never award one (turn-0 Leave included); the turn-0 Leave still does not refresh the tavern', () => {
    const c = mid(), n = c.dungeons.length;
    for (let k = 0; k < 200; k++) {
      const started = startRaid(withRaids(c, k), n);
      const left = abandonRaid(started);
      expect(left.exitVouchers ?? 0).toBe(0);
      expect(left.tavern).toEqual(started.tavern); // docs/34 X-03 unchanged
      expect(finishRaid(started, false).exitVouchers ?? 0).toBe(0);
    }
  });

  it('holds at most 3: a fourth is not awarded', () => {
    let c = mid();
    const n = c.dungeons.length;
    let k = 0;
    for (let held = 1; held <= 3; held++) {
      while (!rolls(c, k)) k++;
      c = winAt(c, n, k++);
      expect(c.exitVouchers).toBe(held);
    }
    while (!rolls(c, k)) k++;
    const full = winAt(c, n, k);
    expect(full.exitVouchers).toBe(EXIT_INTERVIEW.cap);
    expect(full.lastOutcome!.exitVoucher).toBeUndefined();
  });

  it('can be earned from the start: hiring is unlocked and a fresh company’s first win can award one', () => {
    const fresh = newCompany('v08-recruit-fresh');
    expect(isUnlocked(fresh, 'hire')).toBe(true);
    const k = counterWhere(fresh, true);
    expect(winAt(fresh, 1, k).exitVouchers).toBe(1);
  });

  it('a voucher hire is free, counts toward head count and goes to the best open desk like a paid hire', () => {
    const base = { ...mid(), exitVouchers: 2 };
    const i = 0;
    const cost = hireCostFor(base, base.tavern.candidates[i]!, tavernRarities(base)[i]!);
    expect(cost).toBeGreaterThan(0);
    const paid = hire({ ...base, gold: base.gold + cost }, i);
    const free = hire(base, i, { voucher: true });
    expect(free.gold).toBe(base.gold);
    expect(free.exitVouchers).toBe(1);
    expect(free.monsters.length).toBe(base.monsters.length + 1);
    expect(free.monsters).toEqual(paid.monsters); // same recruit, same level and rarity
    const uid = free.monsters.at(-1)!.uid;
    expect(postOf(free, uid)).toEqual(postOf(paid, uid)); // stationBest, as any hire
    expect(free.tavern).toEqual(paid.tavern);
    expect(free.stats.hires).toBe(base.stats.hires + 1);
    // Head count: the next hire is priced at N + 1, exactly as after a paid hire.
    expect(hireCost(free.monsters.length)).toBe(hireCost(base.monsters.length + 1));
    expect(hireCostFor(free, free.tavern.candidates[1]!, tavernRarities(free)[1]!)).toBe(hireCostFor(paid, paid.tavern.candidates[1]!, tavernRarities(paid)[1]!));
  });

  it('a voucher hire needs a voucher and is refused on an already-free hire (the voucher is kept)', () => {
    expect(() => hire({ ...mid(), exitVouchers: 0 }, 0, { voucher: true })).toThrow(/voucher/);
    const fresh = { ...newCompany('v08-recruit-free'), exitVouchers: 1 }; // under 5 on staff: hires cost 0
    expect(hireCostFor(fresh, fresh.tavern.candidates[0]!, tavernRarities(fresh)[0]!)).toBe(0);
    expect(() => hire(fresh, 0, { voucher: true })).toThrow(/already free/);
    expect(hire(fresh, 0).exitVouchers).toBe(1);
  });

  it('save: the field round-trips, is absent on old saves, and is repaired to a whole number 0–3', () => {
    const old = mid();
    expect('exitVouchers' in old).toBe(false);
    expect(exitVouchers(old)).toBe(0);
    expect(decodeSave(encodeSave({ ...old, exitVouchers: 2 })).exitVouchers).toBe(2);
    expect('exitVouchers' in decodeSave(encodeSave(old))).toBe(false);
    const fix = (v: unknown) => repair({ ...old, exitVouchers: v as number }).exitVouchers;
    expect([fix(7), fix(-2), fix(1.7), fix(Number.NaN), fix('x'), fix(3), fix(0)]).toEqual([3, 0, 1, 0, 0, 3, 0]);
  });
});

describe('v0.8 recruiting: simulator and UI', () => {
  it('the default simulated player earns and spends vouchers', () => {
    let earned = 0;
    const report = simulatePacing('pace-a', 3, { policy: { afterRaid: c => { if (c.lastOutcome?.exitVoucher) earned += 1; return c; } } });
    expect(earned).toBeGreaterThan(0);
    expect(exitVouchers(report.company)).toBeLessThan(earned); // at least one was used on a hire
    const c = { ...mid(), exitVouchers: 1 };
    expect(voucherCandidate(c)).not.toBeNull();
  }, 60_000);

  it('Hire tab: shows the voucher count and a free-hire option on each candidate next to the paid button', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    const c = { ...mid(), exitVouchers: 2 };
    const html = renderToStaticMarkup(createElement(HiringBoard, { company: c, act: () => {} }));
    expect(html).toContain('Exit Interview vouchers: 2/3');
    expect(html.match(/data-voucher-hire=/g)?.length).toBe(c.tavern.candidates.length);
    expect(html.match(/Hire free \(voucher\)/g)?.length).toBe(c.tavern.candidates.length);
    expect(html.match(/>Hire · /g)?.length).toBe(c.tavern.candidates.length); // the paid button stays
    const none = renderToStaticMarkup(createElement(HiringBoard, { company: mid(), act: () => {} }));
    expect(none).not.toContain('Exit Interview vouchers'); // v0.9.2 R-036 (JUN-14): no "0/3" box before the first voucher
    expect(none).not.toContain('data-voucher-hire');
  });

  it('raid statement: an awarded voucher reads "Exit Interview: one of the heroes wants a job" with the count', () => {
    const c = mid(), n = c.dungeons.length;
    const out = winAt(c, n, counterWhere(c, true));
    // Package A 06: the line moved from the one-screen statement into its Details sheet (StatementDetails).
    const html = renderToStaticMarkup(createElement(StatementDetails, { company: out, o: out.lastOutcome! }));
    expect(html).toContain('Exit Interview:</b> one of the heroes wants a job. Voucher for a free hire (1/3)');
    // S5, the raid-won moment: a won raid shows a banner (tap for the statement), so the statement itself is rendered here
    expect(renderToStaticMarkup(createElement(Outcome, { company: out, act: () => {}, openStations: () => {}, autopilot: 'off', onAutopilot: () => {} }))).toContain('data-details');
    const plain = winAt(c, n, counterWhere(c, false));
    expect(renderToStaticMarkup(createElement(DungeonsScreen, { company: plain, act: () => {}, speed: 1, onSpeed: () => {} }))).not.toContain('Exit Interview');
    expect(renderToStaticMarkup(createElement(StatementDetails, { company: plain, o: plain.lastOutcome! }))).not.toContain('Exit Interview');
    expect(stationedIn(dungeonOf(out, n)).length).toBeGreaterThan(0);
  });
});
