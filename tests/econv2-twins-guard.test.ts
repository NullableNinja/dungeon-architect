// Economy v2 twins (docs/78 Q2; lead ruling 2026-12-26). Each today's-economy test gated with `skipIf(V2_ACTIVE)`
// (tests/econGate.ts) because economy v2 changes its numbers gets a twin here that asserts the v2 rule, so v2 is
// tested and not only skipped. The golden saves are old-economy saves; under the forced override their gold is far
// below a v2 Merger fee (the 8 h save: ~1e3 gold against a 7.4e14 fee), so the flow twins first make the company able
// to pay, then check that v2 changes the price and nothing else.
// @ts-ignore -- Node built-in test fixture; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { ECON_V2, ladderFactor, rankDungeon, resetEconV2Override } from '../src/v04/engine/econV2';
import { PROMOTE } from '../src/v04/engine/data07';
import { decodeSave } from '../src/v04/engine/save';
import { investorBuyout } from '../src/v04/engine/buyout';
import { bestRank } from '../src/v04/engine/milestones';
import { promoteDonors, promoteFee, promoteMonster } from '../src/v04/engine/roster';
import { autoMergeMonsters, mergeLedger } from '../src/v04/engine/staffing';
import { rarityIndex } from '../src/v04/engine/recruit';
import { nextSteps } from '../src/v04/engine/nextStep';
import { lossPauseRead } from '../src/v04/ui/ux2/LossPause';
import type { RaidOutcome } from '../src/v04/engine/raid';

const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'))!;
const RICH = 1e20; // pays any v2 Merger fee on these saves (8 h: 7.4e14) and still shows the charge in a double
const on = () => { ECON_V2.enabled = true; };
afterEach(() => resetEconV2Override());

describe('v2 twin of v08-recruiting / v08-exploit / econv2-flag: the Merger fee on the ladder', () => {
  beforeEach(on);
  it('the fee is today\'s formula × ladderFactor(the deepest dungeon open), finite and never below today\'s', () => {
    for (const rank of [1, 2, 3, 8]) for (const r of ['common', 'uncommon', 'rare'] as const) for (const deep of [1, 2, 4, 9, 13, 20]) {
      const c = { rank, milestones: {}, dungeons: Array.from({ length: deep }, (_, k) => ({ n: k + 1 })) };
      const today = PROMOTE.feeBase * PROMOTE.feeTierGrowth ** rarityIndex(r) * PROMOTE.feeRankGrowth ** (rank - 1);
      const key = Math.max(rankDungeon(rank), deep);
      const fee = promoteFee(c, r);
      expect(fee, `rank ${rank} ${r} D${deep}`).toBe(Math.round(Math.min(1e300, today * ladderFactor(key))));
      expect(Number.isFinite(fee) && fee >= Math.round(today)).toBe(true);
    }
  });
  it('the fee follows the best rank reached under v2 too: it does not drop after a buyout', () => {
    const before = load('8h');
    const sold = investorBuyout({ ...before, shares: before.shares ?? 0 }, 0);
    expect(bestRank(sold)).toBe(bestRank(before));
    expect(promoteFee(sold, 'common')).toBeGreaterThanOrEqual(promoteFee({ rank: 1, milestones: {}, dungeons: [{ n: 1 }] }, 'common'));
  });
});

describe('v2 twin of pkgB-merge-strongest / pkgB-bulk / pkgB-crew / hotfix-v031: auto-merge under v2', () => {
  it('with the fees paid, v2 makes the same Mergers as today (the strongest stays), and charges today\'s fees × the ladder', () => {
    const c = { ...load('8h'), gold: RICH };
    ECON_V2.enabled = false; // today's economy, explicitly (a forced-on run sets the override before each test)
    const off = autoMergeMonsters(c), offLedger = mergeLedger(c);
    on();
    const v2 = autoMergeMonsters(c), v2Ledger = mergeLedger(c);
    expect(v2.merges.map(m => [m.keep.uid, m.donors.map(d => d.uid)])).toEqual(off.merges.map(m => [m.keep.uid, m.donors.map(d => d.uid)]));
    expect(v2.merges).toHaveLength(6);
    expect(v2Ledger.strongerLeave).toBe(0);
    expect(v2Ledger.leave).toBe(offLedger.leave);
    const paidOff = RICH - off.company.gold, paidV2 = RICH - v2.company.gold;
    expect(paidV2).toBeGreaterThan(paidOff);
  });
});

describe('v2 twin of pkgB-econ R2: every Merger leaves one free-hire voucher', () => {
  beforeEach(on);
  it('under v2, a paid Merger leaves one voucher', () => {
    const c = { ...load('8h'), gold: RICH, exitVouchers: 0 };
    const keep = c.monsters.find(m => promoteDonors(c, m.uid).length >= 2)!;
    const merged = promoteMonster(c, keep.uid, promoteDonors(c, keep.uid).slice(0, 2).map(m => m.uid));
    expect(merged.exitVouchers).toBe(1);
    expect(c.gold - merged.gold, 'the Merger is paid in v2 gold').toBeGreaterThan(0);
  });
});

describe('v2 twin of v10-guidance / v029-rex29-03: a paid fix under v2', () => {
  beforeEach(on);
  it('a company with v2-scale gold is offered a paid next step that applies, and the loss pause offers a fix to apply', () => {
    const c = { ...load("3h"), gold: RICH, souls: RICH };
    const rows = nextSteps(c, 1_800_000_000_000, '2027-01-15', 6);
    const paid = rows.find(r => !r.free);
    expect(paid, JSON.stringify(rows.map(r => r.id))).toBeTruthy();
    expect(paid!.apply!(c)).not.toBe(c);
    const base = { ...load('8h'), gold: RICH, souls: RICH };
    const n = base.dungeons[base.dungeons.length - 1]!.n;
    const lost: CompanyState = { ...base, raid: null, lossStreak: 2, lastOutcome: { dungeon: n, raidNo: 2, won: false, abandoned: false, partyName: 'A quartet of auditors', line: '', gold: 0, souls: 0, xp: 0, items: [], stolenGold: 0, stolenItem: null, cleared: false, newDungeon: null, bones: 0 } as unknown as RaidOutcome };
    expect(lossPauseRead(lost, lost.lastOutcome!).fix.kind).toBe('apply');
  });
});
