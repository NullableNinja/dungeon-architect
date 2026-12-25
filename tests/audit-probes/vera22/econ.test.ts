// @ts-ignore -- Node built-in
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../../../src/v04/engine/company';
import { decodeSave, encodeSave } from '../../../src/v04/engine/save';
import { exitVouchers, hire, hireUnplaced, tavernRarities } from '../../../src/v04/engine/actions';
import { promoteMonster } from '../../../src/v04/engine/roster';
import { MONSTER_LEVEL_CAP } from '../../../src/v04/engine/data';
import { addXp, replacementFor } from '../../../src/v04/engine/actions';
import { staffAll } from '../../../src/v04/engine/staffing';
import { backOfficeRate, frontierDesks, hireCostFor, promoteFee } from '../../../src/v04/engine/roster';
import { autoMergeMonsters, mergeLedger } from '../../../src/v04/engine/staffing';
import { hireMany, planHires, quoteHires, applyHires } from '../../../src/v04/engine/bulk';
import { EXIT_INTERVIEW } from '../../../src/v04/engine/data07';
import { invariants } from '../rex-helpers';

declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA22_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const DIR = 'tests/fixtures/saves';
const golden = (): [string, CompanyState][] => (readdirSync(DIR) as string[]).filter(f => f.endsWith('.json')).map(f => [f, decodeSave(readFileSync(`${DIR}/${f}`, 'utf8') as string)]);
const load = (f: string) => decodeSave(readFileSync(`${DIR}/${f}`, 'utf8') as string);
const prices = (c: CompanyState) => c.tavern.candidates.map((t, i) => hireCostFor(c, t, tavernRarities(c)[i]));

describe.skipIf(!ON)('vera22 crew economy', () => {
  it('E0 survey: golden saves (rank, staff, desks, vouchers, tavern prices)', () => {
    for (const [f, c] of golden()) log(f, { rank: c.rank, gold: Math.round(c.gold), staff: c.monsters.length, desks: frontierDesks(c), vouchers: c.exitVouchers ?? 0, prices: prices(c), rar: tavernRarities(c), bo: c.tavern.candidates.map((t, i) => backOfficeRate(c, t, tavernRarities(c)[i])), fee: promoteFee(c, 'common'), raid: c.raid?.stage ?? null });
  });
});

const rich = (c: CompanyState, gold = 1e9): CompanyState => ({ ...c, gold, raid: null });
const SAVES = ['fresh.json', '0.5h.json', '1h.json', '3h.json', '8h.json', '20h.json', 'state-buyout.json', 'state-temps.json'];

describe.skipIf(!ON)('vera22 bulk hiring', () => {
  it('E1 Tavern quote equals the real run (n = 1, 10, 40, Max) with 0 / 3 / 6 vouchers; every price finite and >= 0', () => {
    let cases = 0, mismatch = 0, bad = 0, sumDiff = 0;
    for (const f of SAVES) for (const v of [0, 3, 6]) for (const n of [1, 10, 40]) for (const g of [1e9, 500]) {
      const c = { ...rich(load(f), g), exitVouchers: v };
      const q = quoteHires(c, n), run = hireMany(c, n);
      cases++;
      // sum of the single-hire prices actually charged, step by step
      let x: CompanyState = c, single = 0;
      for (let k = 0; k < run.hired.length; k++) { const before = x.gold; const r = hireMany(x, 1, { place: false }); single += before - r.company.gold; x = r.company; }
      if (q.n !== run.hired.length || q.gold !== run.gold || q.vouchers !== run.vouchers || single !== run.gold) { mismatch++; log('MISMATCH', { f, v, n, g, q, run: { n: run.hired.length, gold: run.gold, vouchers: run.vouchers }, single }); }
      sumDiff += Math.abs(single - run.gold);
      for (let k = 0; k < 3; k++) { const p = hireCostFor(run.company, run.company.tavern.candidates[k]!, tavernRarities(run.company)[k]); if (!Number.isFinite(p) || p < 0) bad++; }
      if (run.gold < 0 || run.company.gold < 0) bad++;
      const inv = invariants(run.company); if (inv.length) { bad++; log('INV', { f, inv }); }
    }
    log('E1', { cases, mismatch, bad, sumDiff });
    expect(mismatch).toBe(0); expect(bad).toBe(0);
  });
  it('E2 Max / x10 plan vs apply on every save (all-or-nothing x10, Max never over-hires)', () => {
    for (const f of SAVES) for (const size of ['max', '10'] as const) {
      const c = rich(load(f), 3000);
      const p = planHires(c, size), r = applyHires(c, size);
      log(`E2 ${f} ${size}`, { plan: { n: p.n, gold: p.gold, short: p.short, target: p.target }, got: { n: r.hired.length, gold: r.gold } });
      if (p.short === 0) { expect(r.hired.length).toBe(p.n); expect(r.gold).toBe(p.gold); } else expect(r.hired.length).toBe(0);
    }
  });
  it('E3 head-count price curve: price for owned = desks-2 .. desks+40 is monotone non-decreasing and finite (back-office kink)', () => {
    for (const f of ['0.5h.json', '8h.json', '20h.json']) {
      const c = load(f), t = c.tavern.candidates[0]!, desks = frontierDesks(c);
      const row: number[] = [];
      for (let o = Math.max(0, desks - 3); o <= desks + 40; o++) row.push(hireCostFor(c, t, 'common', o));
      const drops = row.filter((p, i) => i > 0 && p < row[i - 1]!).length;
      log(`E3 ${f}`, { desks, first: row.slice(0, 6), last: row.at(-1), drops });
      expect(drops).toBe(0);
    }
  });
});

describe.skipIf(!ON)('vera22 Mergers and vouchers', () => {
  it('E4 hire-commons-then-merge for a voucher: gold in vs value out (voucher spent on the priciest seat)', () => {
    for (const f of ['0.5h.json', '3h.json', '8h.json', '20h.json']) {
      let c = rich(load(f), 1e7);
      const start = c.gold;
      let fees = 0, merges = 0, hires = 0, hireGold = 0;
      // Normal play: hire the cheapest seat, auto-merge whenever a set of three appears. 60 rounds.
      for (let k = 0; k < 60; k++) {
        const before = c.gold; const r = hireMany(c, 1); c = r.company; hireGold += before - c.gold; hires += r.hired.length;
        const m = autoMergeMonsters(c); fees += m.merges.reduce((t, x) => t + x.fee, 0); merges += m.merges.length; c = m.company;
      }
      const v = exitVouchers(c);
      const ps = prices(c), best = ps.indexOf(Math.max(...ps));
      log(`E4 ${f}`, { hires, hireGold, merges, fees, vouchers: v, cap: EXIT_INTERVIEW.cap, voucherWorthNow: Math.max(...ps), feeCommon: promoteFee(c, 'common'), spent: start - c.gold, inv: invariants(c) });
      if (v > 0) { const after = hire(c, best, { voucher: true }); log(`E4 ${f} spend voucher`, { paid: c.gold - after.gold, vouchersLeft: exitVouchers(after) }); expect(after.gold).toBe(c.gold); }
      expect(invariants(c)).toEqual([]);
    }
  });
  it('E5 free-hire refill: on a tiny roster a Merger drops head count under freeHires, so the next two commons are free again', () => {
    let c = rich(load('fresh.json'), 1e6);
    const log5: unknown[] = [];
    let freeHires = 0, merges = 0, fees = 0;
    for (let k = 0; k < 40; k++) {
      const cost = Math.min(...prices(c));
      const r = hireMany(c, 1); if (cost === 0) freeHires += r.hired.length; c = r.company;
      const m = autoMergeMonsters(c); merges += m.merges.length; fees += m.merges.reduce((t, x) => t + x.fee, 0); c = m.company;
    }
    const byRarity: Record<string, number> = {}; for (const m of c.monsters) byRarity[m.rarity ?? '?'] = (byRarity[m.rarity ?? '?'] ?? 0) + 1;
    log('E5', { goldSpent: 1e6 - c.gold, staff: c.monsters.length, freeHires, merges, fees, vouchers: exitVouchers(c), byRarity, rank: c.rank, ...log5 });
  });
  it('E6 merge integrity on every save: no item duplicated or lost, keeper gets max level, voucher clamp at cap', () => {
    for (const f of SAVES) {
      const c = { ...rich(load(f), 1e9), exitVouchers: 5 };
      const r = autoMergeMonsters(c);
      const worn = (x: CompanyState) => x.monsters.flatMap(m => Object.values(m.gear ?? {})).filter(Boolean).sort();
      const donorGear = r.merges.flatMap(m => m.donors.flatMap(d => Object.values(d.gear ?? {}))).filter(Boolean);
      const lost = worn(c).filter(u => !worn(r.company).includes(u) && !donorGear.includes(u));
      const levelOk = r.merges.every(m => m.level === Math.max(m.keep.level, ...m.donors.map(d => d.level)));
      log(`E6 ${f}`, { merges: r.merges.length, items: [c.inventory.length, r.company.inventory.length], wornBefore: worn(c).length, wornAfter: worn(r.company).length, donorGear: donorGear.length, lostWorn: lost.length, levelOk, vouchers: [c.exitVouchers, r.company.exitVouchers], strongerLeave: mergeLedger(c).strongerLeave, inv: invariants(r.company) });
      expect(r.company.inventory.length).toBe(c.inventory.length);
      expect(lost).toEqual([]);
      expect(r.company.exitVouchers ?? 0).toBeLessThanOrEqual(EXIT_INTERVIEW.cap);
      expect(invariants(r.company)).toEqual([]);
    }
  });
  it('E7 voucher clamp on load (junk values)', () => {
    const base = load('8h.json');
    const out: Record<string, unknown> = {};
    for (const v of [99, 7, 6, -3, 2.7, NaN, Infinity, '5', null, 1e308]) {
      try { const back = decodeSave(encodeSave({ ...base, exitVouchers: v as never })); out[String(v)] = back.exitVouchers; } catch (e) { out[String(v)] = `THREW ${(e as Error).message}`; }
    }
    log('E7', out);
  });
  it('E8 keeper level vs its own level cap (a renewed donor lends its over-cap level)', () => {
    const c0 = rich(load('20h.json'), 1e9);
    const type = c0.monsters[0]!.type;
    const mk = (uid: string, level: number, renewals = 0) => ({ uid, type, level, xp: 0, gear: {}, rarity: 'common' as const, name: uid, renewals });
    const c = { ...c0, monsters: [...c0.monsters, mk('m:k', 10, 0), mk('m:d1', 160, 3), mk('m:d2', 1, 0)] };
    // keeper must be strongest: give it all the best gear
    const r = autoMergeMonsters({ ...c, monsters: c.monsters.filter(m => m.type !== type || m.uid.startsWith('m:k') || m.uid.startsWith('m:d')) });
    const merge = r.merges.find(m => m.donors.some(d => d.uid.startsWith('m:d')) || m.keep.uid.startsWith('m:'));
    log('E8', merge ? { keep: merge.keep.uid, keepLevel: merge.keep.level, renewals: merge.keep.renewals, donors: merge.donors.map(d => [d.uid, d.level, d.renewals]), result: merge.level } : 'no merge');
  });
  it('E8b manual Merger: keeper takes a renewed donor level above its own cap', () => {
    const c0 = rich(load('20h.json'), 1e9);
    const type = c0.monsters[0]!.type;
    const capK = MONSTER_LEVEL_CAP(c0.rank, 0), capD = MONSTER_LEVEL_CAP(c0.rank, 3);
    const mk = (uid: string, level: number, renewals = 0) => ({ uid, type, level, xp: 0, gear: {}, rarity: 'common' as const, name: uid, renewals });
    const c = { ...c0, monsters: [...c0.monsters, mk('m:k', 10, 0), mk('m:d1', capD, 3), mk('m:d2', 1, 0)] };
    const r = promoteMonster(c, 'm:k', ['m:d1', 'm:d2']);
    const k = r.monsters.find(m => m.uid === 'm:k')!;
    const k2 = addXp(r, ['m:k'], 1e9).monsters.find(m => m.uid === 'm:k')!;
    log('E8b', { rank: c0.rank, keeperCap: capK, donorLevel: capD, result: k.level, renewals: k.renewals ?? 0, afterXp: [k2.level, k2.xp] });
  });
  it('E9 hire RNG: replacement and stored offers do not change with free actions (merge, staffing, reload)', () => {
    const c = rich(load('8h.json'), 1e9);
    const a = replacementFor(c), afterMerge = replacementFor(autoMergeMonsters(c).company), afterStaff = replacementFor(staffAll(c).company), afterReload = replacementFor(decodeSave(encodeSave(c)));
    const h1 = hire(c, 0), h2 = hire(decodeSave(encodeSave(c)), 0);
    log('E9', { a, afterMerge, afterStaff, afterReload, sameHire: JSON.stringify(h1.tavern) === JSON.stringify(h2.tavern), nextUid: [c.nextUid, autoMergeMonsters(c).company.nextUid] });
    expect(afterReload).toEqual(a); expect(afterMerge).toEqual(a);
  });
});
