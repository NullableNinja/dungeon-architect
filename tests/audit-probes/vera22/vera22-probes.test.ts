// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../../../src/v04/engine/company';
import { decodeSave, encodeSave } from '../../../src/v04/engine/save';
import { addTrap, claimIncome, dungeonOf, newDungeon, pendingIncome, shapeOf, totalLevels, incomeTiles, type DungeonState } from '../../../src/v04/engine/dungeon';
import { addXp, promote } from '../../../src/v04/engine/actions';
import { buyoutShares, investorBuyout } from '../../../src/v04/engine/buyout';
import { renovateFloorPlan, renovateBlock, reshapeDungeon, unlockedShapes, migrateBoardShapes } from '../../../src/v04/engine/reshape';
import { applyOp, commitRemodel } from '../../../src/v04/engine/remodel';
import { COMPONENTS, componentPrice, goldPerPermit, permitsSpent, stockOf, synergyIncomePct, trapRows, validateLayout } from '../../../src/v04/engine/franchise';
import { EMPIRE_RULES } from '../../../src/v04/engine/branchRules';
import { branchRate, branchRows, gradeOf, gradeWaiting, levelAllPlan, levelBranch, levelStep, promoteBranch, totalTakings } from '../../../src/v04/engine/branches';
import { bulkPlan } from '../../../src/v04/engine/empireBulk';
import { partnersView } from '../../../src/v04/engine/partners';
import { managerCost, managerLevelCost } from '../../../src/v04/engine/data05';
import { SHAPE_IDS, type ShapeId } from '../../../src/v04/engine/board';
import { badNumbers, invariants } from '../rex-helpers';

declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA22_PROBES;
const H = 3_600_000;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const load = (f: string) => decodeSave(readFileSync(`tests/fixtures/saves/${f}.json`, 'utf8'));
const nowOf = (c: CompanyState, hours = 4) => Math.max(...c.dungeons.map(d => d.lastClaim)) + hours * H;
const levelSum = (d: DungeonState) => d.tiles.reduce((t, x) => t + (x.kind === 'minion_room' || x.kind === 'trap' ? x.level : 0), 0) + [...stockOf(d).minion_room, ...stockOf(d).trap].reduce((a, b) => a + b, 0);
const kinds = (d: DungeonState) => d.tiles.reduce((m, t) => ({ ...m, [t.kind === 'trap' ? `trap:${t.trap}` : t.kind]: ((m as Record<string, number>)[t.kind === 'trap' ? `trap:${t.trap}` : t.kind] ?? 0) + 1 }), {} as Record<string, number>);

describe.skipIf(!ON)('vera22: Package C empire screens', () => {
  it('V22-01 rules batch 1 stays off: a save that sets branchRules and supervisor grades changes nothing', () => {
    const base = load('20h');
    const now = nowOf(base, 4);
    const forged = JSON.parse(encodeSave(base));
    // encodeSave wraps; edit the company inside whatever envelope it uses
    const inner = typeof forged === 'object' && forged.company ? forged.company : forged;
    inner.branchRules = 1;
    for (const d of inner.dungeons) if (d.manager) d.manager.grade = 3;
    const c = decodeSave(JSON.stringify(forged));
    const kept = c.dungeons.filter(d => (d.manager as { grade?: number } | null)?.grade === 3).length;
    const d2 = dungeonOf(c, 2), b2 = dungeonOf(base, 2);
    const rows = { flag: EMPIRE_RULES.branches, branchRulesKept: (c as { branchRules?: number }).branchRules, gradesKept: kept,
      gradeOf: gradeOf(d2), gradeWaiting: gradeWaiting(d2), rateForged: branchRate(c, d2), rateBase: branchRate(base, b2),
      pendForged: pendingIncome(c, d2, now).gold, pendBase: pendingIncome(base, b2, now).gold, takingsForged: totalTakings(c), takingsBase: totalTakings(base),
      levelD2: d2.manager?.level, levelBase: b2.manager?.level };
    let promoteErr = ''; try { promoteBranch(c, 2, now); } catch (e) { promoteErr = (e as Error).message; }
    log('V22-01', { ...rows, promoteErr, rowGrades: branchRows(c, 'x1', now).map(r => r.grade) });
    expect(EMPIRE_RULES.branches).toBe(false);
    expect(rows.pendForged).toBe(rows.pendBase);
    expect(rows.rateForged).toBe(rows.rateBase);
    expect(promoteErr).toMatch(/No supervisor/);
  });

  it('V22-02 bulk Level ×10 / Max equals ten single level-ups (banking included)', () => {
    const c = { ...load('20h'), gold: 1e9 };
    const now = nowOf(c, 4);
    const bulk = levelBranch(c, 2, 10, now);
    let single = c; for (let i = 0; i < 10; i++) single = levelStep(2, now)(single)!.next;
    const plan = bulkPlan(c, levelStep(2, now), 'x10');
    const max = bulkPlan({ ...c, gold: 5e6 }, levelStep(2, now), 'max');
    log('V22-02', { bulkGold: bulk.gold, singleGold: single.gold, planCost: plan.cost, planAfterGold: plan.after.gold, bulkLevel: dungeonOf(bulk, 2).manager?.level, singleLevel: dungeonOf(single, 2).manager?.level, maxCount: max.count, maxCost: max.cost, maxAfterGold: max.after.gold });
    expect(bulk.gold).toBe(single.gold);
    expect(JSON.stringify(bulk)).toBe(JSON.stringify(single));
  });

  it('V22-03 Level all: preview == commit, pays each level once, no free gold; timing on a rich company', () => {
    const c = { ...load('20h'), gold: 1e12 };
    const now = nowOf(c, 4);
    const t0 = Date.now();
    const plan = levelAllPlan(c, Infinity, now);
    const ms = Date.now() - t0;
    const banked = c.dungeons.filter(d => d.manager).reduce((x, d) => claimIncome(x, d.n, now, addXp), c);
    log('V22-03', { ms, buys: plan.buys.length, levels: plan.levels, hires: plan.hires, cost: plan.cost, goldBefore: c.gold, goldAfter: plan.after.gold, bankedOnly: banked.gold - c.gold, check: c.gold + (banked.gold - c.gold) - plan.cost - plan.after.gold, invariants: invariants(plan.after) });
    expect(Math.abs(c.gold + (banked.gold - c.gold) - plan.cost - plan.after.gold)).toBeLessThanOrEqual(1); // 1 gold of banking dust
  });

  it('V22-04 extreme dungeons D200 / D1000: prices, takings, Partners and Level all stay finite and non-negative', () => {
    const base = load('20h');
    const out: Record<string, unknown> = {};
    for (const n of [200, 1000, 2000]) {
      const d0 = newDungeon(base.seed, n, nowOf(base, 0));
      const d: DungeonState = { ...d0, cleared: true, manager: { level: 1 } };
      const c: CompanyState = { ...base, gold: Number.MAX_SAFE_INTEGER, dungeons: [...base.dungeons, d] };
      const now = nowOf(base, 8);
      const t0 = Date.now();
      const rows = branchRows(c, 'max', now).find(r => r.n === n)!;
      const plan = levelAllPlan(c, Infinity, now, 200);
      const pv = partnersView({ ...c, dungeons: c.dungeons.map(x => ({ ...x, cleared: true })) });
      const pend = pendingIncome(c, d, now);
      const comp = componentPrice(d, 'trap:spikes', 0, c);
      const shapes: Record<string, number> = {};
      for (const s of SHAPE_IDS) { const t1 = Date.now(); try { const r = reshapeDungeon(c.seed, d, 'hq', s, 'renovate'); shapes[s] = r.d.tiles.length; } catch (e) { shapes[s] = -1; } shapes[`${s}ms`] = Date.now() - t1; }
      out[`D${n}`] = { tiles: d.tiles.length, shape: shapeOf(d), managerCost: managerCost(n), levelCost1: managerLevelCost(n, 1), levelCost500: managerLevelCost(n, 500), rate: rows.rate, planCount: rows.plan?.count, planCost: rows.plan?.cost,
        levelAllBuys: plan.buys.length, levelAllGold: plan.after.gold, partnersOffer: pv.offer, partnersMult: pv.multAfter, pendGold: pend.gold, goldPerPermit: goldPerPermit(n), compGold: comp.gold,
        bad: [...badNumbers(rows.rate), ...badNumbers(plan.after).slice(0, 3), ...badNumbers(pv).slice(0, 3), ...badNumbers(pend)], ms: Date.now() - t0, shapes };
    }
    log('V22-04', out);
  });
});

describe.skipIf(!ON)('vera22: promotion (performance review) and Silent Partners', () => {
  it('V22-06 promotion gems pay once per rank for the company lifetime; Partners forecast equals the sale', () => {
    const c0 = { ...load('20h'), gold: 1e15 };
    const ready = (c: CompanyState) => ({ ...c, attributes: Object.fromEntries(Object.entries(c.attributes).map(([k]) => [k, 10 * c.rank])) as CompanyState['attributes'], counters: { ...c.counters, raidsWon: 1e6 } });
    const p1 = promote(ready(c0));
    const reloaded = decodeSave(encodeSave(c0));
    const p1b = promote(ready(reloaded));
    const sold = investorBuyout(c0, nowOf(c0, 1));
    let s = sold; const gems: number[] = [];
    for (let r = 1; r < c0.rank + 2; r++) { const before = s.gems ?? 0; s = promote(ready(s)); gems.push((s.gems ?? 0) - before); }
    const pv = partnersView(c0);
    log('V22-06', { rank0: c0.rank, gemsFirst: (p1.gems ?? 0) - (c0.gems ?? 0), gemsAfterReload: (p1b.gems ?? 0) - (reloaded.gems ?? 0), afterBuyoutGemsPerRank: gems, offer: pv.offer, saleShares: (sold.shares ?? 0) - (c0.shares ?? 0), soldGold: sold.gold, secondSale: buyoutShares(sold) });
    expect(pv.offer).toBe((sold.shares ?? 0) - (c0.shares ?? 0));
  });
});

describe.skipIf(!ON)('vera22: rules batch 1 latent (flag flipped inside the test only)', () => {
  it('V22-05 with the flag on, a save carrying branchRules:1 skips the migration and keeps a forged grade 3 (x8 takings)', () => {
    const base = load('20h');
    const now = nowOf(base, 4);
    const forged = JSON.parse(encodeSave(base));
    forged.company.branchRules = 1;
    for (const d of forged.company.dungeons) if (d.manager) d.manager.grade = 3;
    const text = JSON.stringify(forged);
    const was = EMPIRE_RULES.branches;
    try {
      EMPIRE_RULES.branches = true;
      const honest = decodeSave(encodeSave(base)), cheat = decodeSave(text);
      const h2 = dungeonOf(honest, 2), c2 = dungeonOf(cheat, 2);
      log('V22-05', { honestLevel: h2.manager?.level, honestGrade: gradeOf(h2), cheatLevel: c2.manager?.level, cheatGrade: gradeOf(c2),
        honestRate: branchRate(honest, h2), cheatRate: branchRate(cheat, c2), honestTakings: totalTakings(honest), cheatTakings: totalTakings(cheat),
        cheatPend: pendingIncome(cheat, c2, now).gold, honestPend: pendingIncome(honest, h2, now).gold });
    } finally { EMPIRE_RULES.branches = was; }
  });
});

describe.skipIf(!ON)('vera22: board shapes and Renovate', () => {
  it('V22-17 renovate is reachable before Remodel opens (engine gate)', () => {
    const out: Record<string, unknown> = {};
    for (const f of ['0.5h', '1h', '3h']) {
      const c = load(f);
      let ok: string[] = [];
      for (const d of c.dungeons) for (const s of unlockedShapes(c)) if (!renovateBlock(c, d.n, s)) { try { renovateFloorPlan(c, d.n, s); ok.push(`D${d.n}->${s}`); } catch { /* */ } }
      // @ts-ignore dynamic import of the gate
      out[f] = { deepest: Math.max(...c.dungeons.map(d => d.n)), cleared: c.dungeons.filter(d => d.cleared).map(d => d.n), unlocked: unlockedShapes(c), renovations: ok };
    }
    log('V22-17', out);
  });

  it('V22-10 renovate round trips on the 20h company: gold, levels, kinds, fire code and pending pay', () => {
    const c0 = load('20h');
    const now = nowOf(c0, 6);
    const rows: unknown[] = [];
    for (const d of c0.dungeons) {
      const from = shapeOf(d);
      for (const s of unlockedShapes(c0)) {
        if (renovateBlock(c0, d.n, s)) continue;
        const c1 = renovateFloorPlan(c0, d.n, s);
        const back = renovateBlock(c1, d.n, from) ? null : renovateFloorPlan(c1, d.n, from);
        const d1 = dungeonOf(c1, d.n), db = back ? dungeonOf(back, d.n) : null;
        const problems = validateLayout(d1).map(p => p.code);
        const r = { n: d.n, from, to: s, gold1: c1.gold - c0.gold, goldBack: back ? back.gold - c0.gold : null, lv0: levelSum(d), lv1: levelSum(d1), lvBack: db ? levelSum(db) : null,
          kindsSame: JSON.stringify(Object.entries(kinds(d)).sort()) === JSON.stringify(Object.entries(kinds(d1)).sort()), rows0: trapRows(d).length, rows1: trapRows(d1).length, problems1: problems,
          tilesBackSame: db ? JSON.stringify(db.tiles) === JSON.stringify(d.tiles) : null,
          pend0: pendingIncome(c0, d, now).gold, pend1: pendingIncome(c1, d1, now).gold, syn0: synergyIncomePct(d), syn1: synergyIncomePct(d1), tl0: totalLevels(d), tl1: totalLevels(d1), it0: incomeTiles(d), it1: incomeTiles(d1), inv: invariants(c1) };
        rows.push(r);
      }
    }
    const odd = (rows as { gold1: number; goldBack: number | null; lv0: number; lv1: number; lvBack: number | null; kindsSame: boolean; rows1: number; rows0: number; problems1: string[]; pend0: number; pend1: number; inv: string[] }[])
      .filter(r => r.gold1 !== 0 || (r.goldBack ?? 0) !== 0 || r.lv1 !== r.lv0 || (r.lvBack ?? r.lv0) !== r.lv0 || !r.kindsSame || r.rows1 > r.rows0 || r.problems1.length || r.pend1 > r.pend0 || r.inv.length);
    log('V22-10 count', { total: rows.length, odd: odd.length });
    for (const r of odd.slice(0, 40)) log('V22-10 odd', r);
    const best = (rows as { n: number; to: string; pend0: number; pend1: number }[]).reduce((a, r) => (r.pend1 - r.pend0 > a.gain ? { gain: r.pend1 - r.pend0, r } : a), { gain: 0, r: null as unknown });
    log('V22-10 best pending gain', best);
  });

  it('V22-11 renovate with bought components: refund never exceeds what was paid, and equals Remodel removal', () => {
    let c: CompanyState = { ...load('20h'), gold: 1e9 };
    const n = 8;
    // D8 has no spare corridors: take three standard traps out first (free; their levels go to the stockroom)
    for (let k = 0; k < 10; k++) { const i = dungeonOf(c, n).tiles.findIndex((t, j) => j > 2 && (t.kind === 'trap' || t.kind === 'memo' || t.kind === 'build') && !t.paid); if (i < 0) break; try { c = applyOp(c, n, { op: 'remove', slot: i }); } catch { break; } }
    const d = dungeonOf(c, n);
    // spend the permits and then gold on components on the corridors that keep the fire code
    let bought = 0;
    for (let i = 1; i < d.tiles.length && bought < 10; i++) {
      for (const comp of COMPONENTS.filter(x => x.kind === 'trap' || x.kind === 'minion_room')) {
        try { c = applyOp(c, n, { op: 'buy', id: comp.id, slot: i }); bought++; break; } catch { /* next */ }
      }
    }
    const dd = dungeonOf(c, n);
    const paidGold = dd.tiles.reduce((t, x) => t + (x.paid?.gold ?? 0), 0);
    const goldBefore = c.gold;
    let removed = c;
    for (let i = dd.tiles.length - 1; i > 0; i--) if (dd.tiles[i]!.paid) removed = applyOp(removed, n, { op: 'remove', slot: i });
    const out: Record<string, unknown> = { bought, paidGold, permits: permitsSpent(dd), removeRefund: removed.gold - goldBefore };
    for (const s of unlockedShapes(c)) {
      if (renovateBlock(c, n, s)) continue;
      const r = renovateFloorPlan(c, n, s);
      const rd = dungeonOf(r, n);
      // and straight back: anything gained on the second leg?
      const back = renovateBlock(r, n, shapeOf(dd)) ? r : renovateFloorPlan(r, n, shapeOf(dd));
      out[s] = { refund: r.gold - goldBefore, backTotal: back.gold - goldBefore, lv: levelSum(rd), lv0: levelSum(dd), rows: trapRows(rd).length, rows0: trapRows(dd).length, problems: validateLayout(rd).map(p => p.code), permitsAfter: permitsSpent(rd) };
    }
    log('V22-11', out);
  });

  it('V22-12 fire code: Manage-drawer traps packed to the limit, then renovated', () => {
    const rows: unknown[] = [];
    const base: CompanyState = { ...load('20h'), gold: 1e12 };
    for (const n of [2, 3, 4, 5, 6, 7, 8, 9]) {
      let c = base;
      // fill every corridor the fire code allows
      for (let pass = 0; pass < 3; pass++) for (let i = 1; i < dungeonOf(c, n).tiles.length; i++) { try { c = addTrap(c, n, i, 'spikes'); } catch { /* skip */ } }
      const d = dungeonOf(c, n);
      for (const s of unlockedShapes(c)) {
        if (renovateBlock(c, n, s)) continue;
        const r = renovateFloorPlan(c, n, s), rd = dungeonOf(r, n);
        const traps0 = d.tiles.filter(t => t.kind === 'trap').length, traps1 = rd.tiles.filter(t => t.kind === 'trap').length;
        rows.push({ n, from: shapeOf(d), to: s, traps0, traps1, rows0: trapRows(d).length, rows1: trapRows(rd).length, stockTrap: stockOf(rd).trap.length, problems: validateLayout(rd).map(p => p.code), syn0: synergyIncomePct(d), syn1: synergyIncomePct(rd) });
      }
    }
    const bad = (rows as { rows0: number; rows1: number }[]).filter(r => r.rows1 > r.rows0);
    log('V22-12 count', { total: rows.length, fireCodeBroken: bad.length });
    for (const r of bad.slice(0, 12)) log('V22-12 broken', r);
  });

  it('V22-13 renovate is not banked: the pending stretch is paid at the new plan', () => {
    const c0 = load('20h');
    const now = nowOf(c0, 8);
    const res: unknown[] = [];
    for (const d of c0.dungeons.filter(x => x.manager)) for (const s of unlockedShapes(c0)) {
      if (renovateBlock(c0, d.n, s)) continue;
      const c1 = renovateFloorPlan(c0, d.n, s);
      const paidNew = claimIncome(c1, d.n, now, addXp).gold - c1.gold;
      const paidOld = claimIncome(c0, d.n, now, addXp).gold - c0.gold;
      if (paidNew !== paidOld) res.push({ n: d.n, to: s, paidOld, paidNew, delta: paidNew - paidOld, pct: Math.round((paidNew / paidOld - 1) * 1000) / 10 });
    }
    log('V22-13', res.slice(0, 20));
  });

  it('V22-14 renovate is deterministic across reload (no free reroll)', () => {
    const c0 = load('20h');
    const reloaded = decodeSave(encodeSave(c0));
    let diffs = 0, tried = 0;
    for (const d of c0.dungeons) for (const s of unlockedShapes(c0)) {
      if (renovateBlock(c0, d.n, s)) continue;
      tried++;
      if (JSON.stringify(dungeonOf(renovateFloorPlan(c0, d.n, s), d.n)) !== JSON.stringify(dungeonOf(renovateFloorPlan(reloaded, d.n, s), d.n))) diffs++;
    }
    // round trip through save of a renovated company keeps it byte for byte
    const r = renovateFloorPlan(c0, 3, 'run');
    log('V22-14', { tried, diffs, saveRoundTrip: JSON.stringify(decodeSave(encodeSave(r))) === JSON.stringify(r) });
    expect(diffs).toBe(0);
  });

  it('V22-15 the update migration runs once: stripping shapes again re-refunds in full', () => {
    let c: CompanyState = { ...load('20h'), gold: 1e9 };
    const n = 8;
    for (let k = 0; k < 10; k++) { const i = dungeonOf(c, n).tiles.findIndex((t, j) => j > 2 && (t.kind === 'trap' || t.kind === 'memo' || t.kind === 'build') && !t.paid); if (i < 0) break; try { c = applyOp(c, n, { op: 'remove', slot: i }); } catch { break; } }
    for (let i = 1; i < dungeonOf(c, n).tiles.length; i++) for (const comp of COMPONENTS.filter(x => x.kind === 'trap' || x.kind === 'minion_room')) { try { c = applyOp(c, n, { op: 'buy', id: comp.id, slot: i }); break; } catch { /* */ } }
    const paid = dungeonOf(c, n).tiles.reduce((t, x) => t + (x.paid?.gold ?? 0), 0);
    const stripped: CompanyState = { ...c, dungeons: c.dungeons.map(d => (d.n === n ? (({ shape: _s, ...rest }) => rest as DungeonState)(d) : d)) };
    const m = migrateBoardShapes(stripped);
    const viaSave = decodeSave(encodeSave(stripped));
    log('V22-15', { paid, migrateGold: m.gold - c.gold, viaSaveGold: viaSave.gold - c.gold, shapeAfter: shapeOf(dungeonOf(m, n)) });
  });

  it('V22-16 Remodel commit banks first; renovate does not (comparison on the same edit size)', () => {
    const c0 = load('20h');
    const now = nowOf(c0, 8);
    const d = dungeonOf(c0, 2);
    // a remodel swap commit for comparison
    let swapPaid = NaN;
    for (let a = 1; a < d.tiles.length && Number.isNaN(swapPaid); a++) for (let b = a + 1; b < d.tiles.length; b++) {
      try { const x = commitRemodel(c0, 2, [{ op: 'swap', a, b }], now); swapPaid = x.gold - c0.gold; break; } catch { /* */ }
    }
    const direct = claimIncome(c0, 2, now, addXp).gold - c0.gold;
    log('V22-16', { remodelCommitBanked: swapPaid, claimDirect: direct });
  });
});
