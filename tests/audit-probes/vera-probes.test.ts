import { beforeAll, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../../src/v04/engine/company';
import { arrange, simulatePacing, raidMinutes, type RaidShape } from '../../src/v04/engine/simulate';
import { addXp, grantItem, toggleLock } from '../../src/v04/engine/actions';
import { addTrapPrice, claimIncome, dungeonOf, newDungeon, pendingIncome, totalLevels, upgradeTile, tileUpgradeCost } from '../../src/v04/engine/dungeon';
import { abandonRaid, choosePath, chooseBuild, chooseMemo, dismissOutcome, isSkillOffer, leavePreview, memoChoices, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../../src/v04/engine/raid';
import { CONTENT05 } from '../../src/v04/engine/content05';
import { investorBuyout } from '../../src/v04/engine/buyout';
import { switchDivision } from '../../src/v04/engine/divisions';
import { applyLayout, buyComponent, componentPrice, exportLayout, goldPerPermit, importLayout, permitAllowance, permitsLeft, removeTile, resetLayout } from '../../src/v04/engine/franchise';
import { applyOp, commitRemodel, type RemodelOp } from '../../src/v04/engine/remodel';
import { COMPONENTS, fitOut, permitsSpent, stockOf } from '../../src/v04/engine/franchise';
import { createRng } from '../../src/engine/rng';
import { incomePerHour, upgradeCost, addTrapCost, offlineCapHours } from '../../src/v04/engine/data05';
import { hoardCapGold } from '../../src/v04/engine/shift';
import { redTapeOpen, redTapeTokens } from '../../src/v04/engine/redTape';
import { isUnlocked } from '../../src/v04/engine/unlocks';
import { decodeSave, encodeSave } from '../../src/v04/engine/save';
import { talentBonus } from '../../src/v04/engine/talents';
import { withStaffBanking } from '../../src/v04/engine/staffing';
import { bestNudge } from '../../src/v04/engine/forkChoice';

/**
 * docs/audits/2026-12-24-vera-exploits-security.md (Vera: exploits and security, v0.9 + batch 4 art).
 * Report-only probes: each prints the numbers the audit quotes. Skipped in the normal suite:
 *   VERA_PROBES=1 npx vitest run tests/audit-probes --reporter=verbose --silent=false
 * Gameplay code is not changed by this audit; nothing here is a regression test yet.
 */
declare const process: { env: Record<string, string | undefined> };
const H = 3_600_000;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
/** UI overhead per Auto-continue raid at 4×: the 4 s outcome countdown and the 1.5 s intro (doc 34 X-11). */
const RAID_OVERHEAD_S = 5.5;

/** One raid played the way an attentive player plays it: best memo gold (else a trap upgrade), build-site upgrades first. */
function playGreedy(c: CompanyState, n: number, p: { paperwork?: boolean; nudge?: boolean } = {}): { company: CompanyState; minutes: number; won: boolean; memoGold: number; levels: number; levelGold: number; tokens: number } {
  c = startRaid(dismissOutcome(c), n);
  const shape: RaidShape = { rolls: 0, battles: 0, actions: 0, choices: 0 };
  let memoGold = 0, levels = 0, levelGold = 0, tokens = 0;
  const lv = (x: CompanyState) => dungeonOf(x, n).tiles.map(t => (t.kind === 'trap' || t.kind === 'minion_room' ? t.level : 0));
  for (let guard = 0; guard < 800 && c.raid; guard++) {
    const r = c.raid;
    const before = lv(c), tok = redTapeTokens(r);
    if (r.stage === 'roll') { c = rollDie(c, p.nudge ? bestNudge(c) : 0); shape.rolls++; }
    else if (r.stage === 'battle') { shape.battles++; shape.actions += r.battle?.actions ?? 0; c = resolveRaidBattle(c); }
    else if (r.stage === 'pick') { c = pickOffer(c, r.offer!.find(isSkillOffer) ?? r.offer![0]!); shape.choices++; }
    else if (r.stage === 'build') { const pw = p.paperwork && redTapeTokens(r) < 2 ? r.build!.findIndex(o => o.kind === 'paperwork') : -1; const i = pw >= 0 ? pw : r.build!.findIndex(o => o.kind === 'upgrade'); c = chooseBuild(c, i >= 0 ? i : 0); shape.choices++; }
    else if (r.stage === 'memo') {
      const memo = CONTENT05.memos.find(m => m.id === r.memo)!;
      const ch = memoChoices(r, memo);
      const gold = ch.map((x, i) => ({ x, i })).filter(({ x }) => x.effect === 'gold_gain').sort((a, b) => b.x.value - a.x.value)[0];
      const trap = ch.findIndex(x => x.effect === 'trap_upgrade');
      const g = c.gold; c = chooseMemo(c, gold ? gold.i : trap >= 0 ? trap : 0); memoGold += c.gold - g; shape.choices++;
    } else if (r.stage === 'fork') { c = choosePath(c, r.fork!.options[r.turn % r.fork!.options.length]!); shape.choices += 0.5; }
    const after = lv(c);
    after.forEach((l, i) => { const k = dungeonOf(c, n).tiles[i]!.kind; for (let x = before[i]!; x < l && before[i]! > 0; x++) { levels++; levelGold += upgradeCost(k as 'trap' | 'minion_room', x, n); } });
    if (c.raid) tokens += Math.max(0, redTapeTokens(c.raid) - tok);
  }
  return { company: c, minutes: raidMinutes(shape, 4) + RAID_OVERHEAD_S / 60, won: !!c.lastOutcome?.won, memoGold, levels, levelGold, tokens };
}
/** Turn every trap of dungeon n into an empty corridor (levels go to the stockroom), then buy `id` on every corridor. */
function wall(c: CompanyState, n: number, id: 'memo' | 'build' | 'vault', opts: { removeTraps?: boolean; permitsOnly?: boolean; spare?: boolean } = {}): { company: CompanyState; bought: number; gold: number } {
  const g0 = c.gold;
  if (opts.spare) { // keep the traps: clear the tiles the fire code lets go (extra card shrines and vaults, every memo)
    for (const kind of ['memo', 'card_shrine', 'vault'] as const) for (let i = dungeonOf(c, n).tiles.length - 1; i > 0; i--) if (dungeonOf(c, n).tiles[i]!.kind === kind) { try { c = removeTile(c, n, i); } catch { /* minimum reached */ } }
  }
  if (opts.removeTraps !== false) for (let i = dungeonOf(c, n).tiles.length - 1; i > 0; i--) if (dungeonOf(c, n).tiles[i]!.kind === 'trap') c = removeTile(c, n, i);
  let bought = 0;
  for (let i = 1; i < dungeonOf(c, n).tiles.length; i++) {
    if (dungeonOf(c, n).tiles[i]!.kind !== 'corridor') continue;
    if (opts.permitsOnly && permitsLeft(dungeonOf(c, n)) < (id === 'memo' ? 1 : 2)) break;
    try { c = buyComponent(c, n, id, i); bought++; } catch { break; }
  }
  return { company: c, bought, gold: g0 - c.gold };
}
function series(c: CompanyState, n: number, raids: number, p: { paperwork?: boolean; nudge?: boolean } = {}) {
  c = arrange(c, n);
  let minutes = 0, wins = 0, memoGold = 0, levels = 0, levelGold = 0, tokens = 0;
  const g0 = c.gold;
  for (let i = 0; i < raids; i++) { const r = playGreedy(c, n, p); c = r.company; minutes += r.minutes; wins += r.won ? 1 : 0; memoGold += r.memoGold; levels += r.levels; levelGold += r.levelGold; tokens += r.tokens; }
  return { company: c, raids, wins, minutes: +minutes.toFixed(1), goldPerHour: Math.round((c.gold - g0) / minutes * 60), memoGoldPerHour: Math.round(memoGold / minutes * 60),
    levelsPerHour: +(levels / minutes * 60).toFixed(1), levelGoldPerHour: Math.round(levelGold / minutes * 60), redTapePerRaid: +(tokens / raids).toFixed(2) };
}

let mid: CompanyState; // pace-a after 12 h of simulated active play (frontier 8, D1–7 cleared, D1–6 supervised, rank 5)
beforeAll(() => { if (process.env.VERA_PROBES) mid = simulatePacing('pace-a', 12).company; });

describe.skipIf(!process.env.VERA_PROBES)('Vera audit probes (docs/audits/2026-12-24)', () => {
  it('VERA-01/02 Remodel walls: memos and build sites on every corridor of a replay dungeon', () => {
    const n = 6;
    const base = series(mid, n, 30);
    const memo = wall(mid, n, 'memo'); const memoRun = series(memo.company, n, 30);
    const build = wall(mid, n, 'build'); const buildRun = series(build.company, n, 30);
    const vault = wall(mid, n, 'vault', { removeTraps: false });
    log('D6 standard', { ...base, company: undefined });
    log('D6 memo wall', { cost: memo.gold, bought: memo.bought, ...memoRun, company: undefined });
    log('D6 build wall', { cost: build.gold, bought: build.bought, ...buildRun, company: undefined });
    log('D6 vault (max 4, traps kept)', { bought: vault.bought });
    // Reset to standard afterwards: the walls are reversible (stockroom keeps the trap levels).
    const back = resetLayout(memoRun.company, n);
    log('memo wall reset', { refund: back.gold - memoRun.company.gold, trapsBack: dungeonOf(back, n).tiles.filter(t => t.kind === 'trap').map(t => t.level).join(',') });
    // Supervisor side effect of the build wall: free room levels raise idle income.
    const lv0 = totalLevels(dungeonOf(mid, n)), lv1 = totalLevels(dungeonOf(buildRun.company, n));
    log('build wall room levels', { before: lv0, after: lv1, rooms: dungeonOf(buildRun.company, n).tiles.filter(t => t.kind === 'minion_room').map(t => t.level).join(',') });
    const rate = (c: CompanyState) => { const d = dungeonOf(c, n); return Math.round(pendingIncome(c, d, d.lastClaim + H).gold); };
    const resetBuild = resetLayout(buildRun.company, n);
    log('D6 supervisor gold/h (same staff)', { before: rate(mid), afterStandard30: rate(base.company), afterBuildWallThenReset: rate(resetBuild), refund: resetBuild.gold - buildRun.company.gold });
    // v0.9.2 R-024 (Decision 1): build sites and memos are capped per plan, so the wall buys nothing extra and its
    // free levels no longer beat the standard board (was 79.1 against 38.8 levels per hour).
    expect(build.bought).toBe(0);
    expect(buildRun.levelsPerHour).toBeLessThanOrEqual(base.levelsPerHour);
  });

  it('VERA-01b frontier and Dungeon 1: memo wall bought with permits only (no gold)', () => {
    for (const n of [1, 3, 8]) {
      const base = series(mid, n, 12);
      const w = wall(mid, n, 'memo', { removeTraps: n !== 8, permitsOnly: true });
      const run = series(w.company, n, 12);
      log(`D${n} memo wall (permits only)`, { cost: w.gold, bought: w.bought, base: { gph: base.goldPerHour, wins: base.wins, memo: base.memoGoldPerHour }, wall: { gph: run.goldPerHour, wins: run.wins, memo: run.memoGoldPerHour } });
    }
  });

  it('VERA-03 trap price: Remodel tray vs the Manage drawer (addTrapCost x1.25 per trap)', () => {
    const rows = mid.dungeons.map(d => {
      const std = newDungeon(mid.seed, d.n).tiles.filter(t => t.kind === 'trap').length;
      const now = d.tiles.filter(t => t.kind === 'trap').length;
      let drawer = 0, tray = 0, permits = permitAllowance(d.n);
      for (let k = std; k < now; k++) {
        drawer += Math.round(addTrapCost(d.n, k) * talentBonus(mid).buildCostMult);
        const p = Math.min(2, permits); permits -= p; tray += (2 - p) * goldPerPermit(d.n);
      }
      // v0.9.2 R-040 (Decision 1): the tray's gold price for a trap, once the permits are spent, is the drawer's.
      return { n: d.n, built: now - std, drawerGold: drawer, trayGold: tray, nextDrawer: addTrapPrice(mid, d.n), nextTray: componentPrice(d, 'trap:spikes', 0, mid).gold };
    });
    log('trap price by dungeon', rows);
    expect(rows.every(r => r.nextTray === r.nextDrawer)).toBe(true);
  });

  it('VERA-04 Show all features: engine features (Red Tape, Remodel permits) open from the first raid', () => {
    const fresh = newCompany('vera-showall', 0);
    const shown: CompanyState = { ...fresh, prefs: { ...fresh.prefs, showAllFeatures: true } };
    log('red tape open', { normal: redTapeOpen(fresh), showAll: redTapeOpen(shown), remodelUi: isUnlocked(shown, 'remodel') });
    // Pacing: default player against the same player with Show all features on (Red Tape + the engine's designing player
    // from raid 1) and against a permits-only memo wall from raid 1.
    const seeds = ['pace-a', 'pace-b', 'pace-c', 'pace-d', 'pace-e'];
    const wallPolicy = { beforeSpend: (c: CompanyState, ctx: { n: number }) => (c.raid ? c : wall(c, ctx.n, 'memo', { removeTraps: false, permitsOnly: true }).company) };
    const rows = seeds.map(seed => {
      const start = newCompany(seed, 0);
      const a = simulatePacing(seed, 8, {});
      const b = simulatePacing(seed, 8, { start: { ...start, prefs: { ...start.prefs, showAllFeatures: true } }, remodel: 'always', nudges: 'smart' });
      const w = simulatePacing(seed, 8, { start: { ...start, prefs: { ...start.prefs, showAllFeatures: true } }, policy: wallPolicy });
      const legit = simulatePacing(seed, 8, { remodel: true, nudges: 'smart' });
      const pick = (r: typeof a) => [1, 2, 3, 4, 5].map(k => r.clearHours[k] === undefined ? null : +r.clearHours[k]!.toFixed(2));
      return { seed, default: pick(a), legitDesigner: pick(legit), showAllDesigner: pick(b), showAllMemoWall: pick(w) };
    });
    log('clear hours D1..D5 (8 h)', rows);
  }, 600_000);

  it('VERA-05 supervisor income is paid at the tile levels of the Collect, not of the period (gold upgrades are not banked)', () => {
    const n = 6;
    const d = dungeonOf(mid, n);
    const now = d.lastClaim + 12 * H;
    const rich = { ...mid, gold: 5_000_000 };
    const order = (first: 'claim' | 'upgrade', k: number) => {
      let c = rich;
      if (first === 'claim') c = claimIncome(c, n, now, addXp);
      for (let i = 0; i < k; i++) { const tiles = dungeonOf(c, n).tiles; const idx = tiles.map((t, j) => ({ t, j })).filter(x => x.t.kind === 'trap' || x.t.kind === 'minion_room').sort((a, b) => tileUpgradeCost(c, n, a.j) - tileUpgradeCost(c, n, b.j))[0]!.j; c = upgradeTile(c, n, idx); }
      if (first === 'upgrade') c = claimIncome(c, n, now, addXp);
      return c.gold;
    };
    const cost = (k: number) => { let c = claimIncome(rich, n, now, addXp); const g = c.gold; for (let i = 0; i < k; i++) { const tiles = dungeonOf(c, n).tiles; const idx = tiles.map((t, j) => ({ t, j })).filter(x => x.t.kind === 'trap' || x.t.kind === 'minion_room').sort((a, b) => tileUpgradeCost(c, n, a.j) - tileUpgradeCost(c, n, b.j))[0]!.j; c = upgradeTile(c, n, idx); } return g - c.gold; };
    const rows = [5, 20, 50].map(k => {
      const a = order('claim', k), b = order('upgrade', k);
      return { upgrades: k, upgradeGold: cost(k), freeGold: b - a, pending12h: Math.round(pendingIncome(rich, d, now).gold) };
    });
    log('D6 12 h pending: upgrade before vs after Collect', rows);
    // The x2 average-level milestone: remove the lowest tiles (Remodel) so the average crosses 25.
    const lv = d.tiles.filter(t => t.kind === 'trap' || t.kind === 'minion_room').map(t => t.level);
    log('D6 average level', { tiles: lv.length, avg: +(lv.reduce((a, b) => a + b, 0) / lv.length).toFixed(1) });
    const example = (rooms: number[], traps: number[]) => incomePerHour(n, [...rooms, ...traps].reduce((a, b) => a + b, 0), 20, rooms.length + traps.length, 5);
    const rooms = Array(8).fill(26), traps = Array(11).fill(1);
    log('x2 milestone by removal (8 rooms Lv 26, 11 traps Lv 1, 20 staff, supervisor Lv 5)', { withTraps: Math.round(example(rooms, traps)), trapsRemoved: Math.round(example(rooms, [])) });
    // Raw engine calls only: the UI runs every action through withStaffBanking, which banks first since v0.10 R-082 (V1_PROBES BB shows 0 there).
    expect(rows[2]!.freeGold).toBeGreaterThan(0);
  });

  it('VERA-06 Leave or lose: item theft is opt-out (lock every unworn item first)', () => {
    let c = { ...mid, gold: 200_000 };
    for (const r of ['rare', 'epic', 'legendary'] as const) c = grantItem(c, 'mop_of_malice', r, 30);
    const n = c.dungeons.at(-1)!.n;
    const leave = (x: CompanyState) => { let y = startRaid(dismissOutcome(x), n); y = rollDie(y); while (y.raid && y.raid.stage !== 'roll') { const r = y.raid; y = r.stage === 'battle' ? resolveRaidBattle(y) : r.stage === 'pick' ? pickOffer(y, r.offer![0]!) : r.stage === 'build' ? chooseBuild(y, 0) : r.stage === 'memo' ? chooseMemo(y, 0) : choosePath(y, r.fork!.options[0]!); } return y.raid ? { preview: leavePreview(y), out: abandonRaid(y).lastOutcome! } : null; };
    const open = leave(c);
    const worn = new Set(c.monsters.flatMap(m => Object.values(m.gear)));
    let locked = c; for (const i of c.inventory) if (!worn.has(i.uid) && !i.locked) locked = toggleLock(locked, i.uid);
    const shut = leave(locked);
    log('Leave at turn 1 (frontier)', { unlocked: { gold: open?.out.stolenGold, item: open?.out.stolenItem?.rarity ?? null, preview: open?.preview.item?.rarity ?? null }, allLocked: { gold: shut?.out.stolenGold, item: shut?.out.stolenItem ?? null } });
    // Gold theft is 15% of banked gold, capped at one pot: spend first and it is 0.
    const broke = leave({ ...locked, gold: 0 });
    log('Leave with 0 banked gold and everything locked', { gold: broke?.out.stolenGold, item: broke?.out.stolenItem ?? null });
    // v0.10 R-054 (Decision 13a) closed VERA-06: a lock no longer protects from theft (re-run 2026-12-25, docs/audits/2026-12-25-v1-readiness-qa.md).
    expect(shut?.out.stolenItem ?? null).not.toBeNull();
  });

  it('VERA-07 clock debt still holds with Remodel commits, division switches and staff banking in the loop', () => {
    let c = investorBuyout(mid, mid.dungeons[0]!.lastClaim);
    // Rebuild a supervised dungeon 1 quickly: give the post-buyout company the old D1 (cleared, supervised).
    c = { ...c, dungeons: [{ ...mid.dungeons[0]!, n: 1 }] };
    const t0 = c.dungeons[0]!.lastClaim;
    const gold0 = c.gold; const c0 = c;
    const cap = offlineCapHours(c.rank);
    for (let i = 0; i < 10; i++) {
      c = claimIncome(c, 1, t0 + cap * H, addXp);
      c = commitRemodel(c, 1, [{ op: 'swap', a: 3, b: 5 }], t0 + cap * H);
      c = switchDivision(c, 'postal', t0); c = switchDivision(c, 'hq', t0);
      c = withStaffBanking(c, x => x, t0);
      c = claimIncome(c, 1, t0, addXp);
    }
    const first = claimIncome({ ...c0 }, 1, t0 + cap * H, addXp).gold - c0.gold; // one honest cap on the same company
    const oneCap = first;
    log('10 flips with remodel + division switch', { gained: c.gold - gold0, oneCapGold: oneCap, debtHours: +((c.dungeons[0]!.clockDebtMs ?? 0) / H).toFixed(1) });
    expect(c.gold - gold0).toBeLessThan(oneCap * 2);
  });

  it('VERA-08 Hoard cap follows the active division\'s board, not the company frontier', () => {
    const post = investorBuyout(mid, 0);
    const hq = hoardCapGold(mid), fresh = hoardCapGold(post), postal = hoardCapGold(switchDivision(post, 'postal', 0));
    log('hoard cap gold', { hqFrontier8: hq, afterBuyoutD1: fresh, postalD1: postal, gold12h: mid.gold });
  });

  it('VERA-09 Red Tape supply from build sites (v0.9 nudges; v0.10 complaints)', () => {
    const n = mid.dungeons.at(-1)!.n; // the frontier (uncleared)
    const base = series(mid, n, 20, { nudge: true });
    const spare = wall(mid, n, 'build', { removeTraps: false, spare: true });
    const run = series(spare.company, n, 20, { nudge: true, paperwork: true });
    const runNoNudge = series(spare.company, n, 20, { paperwork: true });
    log(`D${n} frontier: Red Tape with spare tiles turned into build sites (traps kept)`, { cost: spare.gold, bought: spare.bought,
      standardSmartNudge: { wins: base.wins, tokensGained: base.redTapePerRaid }, buildSitesPaperworkNudge: { wins: run.wins, tokensGained: run.redTapePerRaid }, buildSitesNoNudge: { wins: runNoNudge.wins } });
  });

  it('VERA-02b Dungeon 1 build-site farm: free room levels feed the x2 supervisor milestones', () => {
    const n = 1;
    const rate = (c: CompanyState) => { const d = dungeonOf(c, n); return Math.round(pendingIncome(c, d, d.lastClaim + H).gold); };
    const avg = (c: CompanyState) => { const t = dungeonOf(c, n).tiles.filter(x => x.kind === 'trap' || x.kind === 'minion_room'); return +(t.reduce((a, x) => a + x.level, 0) / t.length).toFixed(1); };
    const std = series(mid, n, 100);
    const w = wall(mid, n, 'build');
    const farm = series(w.company, n, 100);
    const reset = resetLayout(farm.company, n);
    log('D1 farm, 100 Auto-continue raids each', {
      before: { supervisorGoldPerHour: rate(mid), avgLevel: avg(mid) },
      standard: { minutes: std.minutes, wins: std.wins, levelsPerHour: std.levelsPerHour, supervisorGoldPerHour: rate(std.company), avgLevel: avg(std.company) },
      buildWall: { cost: w.gold, minutes: farm.minutes, wins: farm.wins, levelsPerHour: farm.levelsPerHour, supervisorGoldPerHour: rate(farm.company), avgLevel: avg(farm.company), rooms: dungeonOf(farm.company, n).tiles.filter(t => t.kind === 'minion_room').map(t => t.level).join(',') },
      afterReset: { refund: reset.gold - farm.company.gold, supervisorGoldPerHour: rate(reset), avgLevel: avg(reset) },
    });
  });

  it('VERA-10 hostile layout codes: what applying one can cost, and decoder robustness', () => {
    const n = 8;
    const d = dungeonOf(mid, n);
    // Keep the fire-code minimums, everything else becomes a minion room (3 permits each).
    const slots = d.tiles.map((t, i) => (i === 0 ? 'S' : 'M')).join('');
    const want = slots.split('');
    want[1] = 'V'; want[3] = 'F'; want[4] = 'F'; want[5] = 'H'; want[6] = 'H'; want[7] = 'C';
    const json = JSON.stringify({ v: 1, n, size: d.tiles.length, chords: d.chords ?? 0, slots: want.join('') });
    let h = 0x811c9dc5; for (let i = 0; i < json.length; i++) { h ^= json.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    const code = `DA8-${btoa(json).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}-${h.toString(16).padStart(8, '0')}`;
    const rich = { ...mid, gold: 1_000_000 };
    let applied: CompanyState | null = null, err: string | null = null;
    try { applied = applyLayout(rich, n, code); } catch (e) { err = (e as Error).message; }
    log('hostile code (all minion rooms) on D8', { err, goldSpent: applied ? rich.gold - applied.gold : null, length: code.length });
    const bad = ['', 'DA8--00000000', 'DA8-%%%%-00000000', `DA8-${'A'.repeat(2_000_000)}-00000000`, 'DA8-eyJfX3Byb3RvX18iOnsieCI6MX19-00000000',
      exportLayout(d).replace(/.$/, '0'), `DA8-${btoa('{"__proto__":{"polluted":1},"v":1,"size":2,"chords":0,"slots":"S."}').replace(/=+$/, '')}-00000000`];
    const results = bad.map(b => { const t = Date.now(); try { importLayout(b); return { ok: true, ms: Date.now() - t }; } catch (e) { return { err: (e as Error).message, ms: Date.now() - t }; } });
    log('malformed codes', results);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('VERA-11 save decoder: prototype keys, huge numbers, deep nesting', () => {
    const text = encodeSave(mid);
    const polluted = text.replace(/"seed":/, '"__proto__":{"polluted":"yes"},"constructor":{"prototype":{"polluted2":"yes"}},"seed":')
      .replace(/"tiles":\[/, '"__proto__":{"evil":1},"tiles":[');
    let ok = false, msg: string | null = null;
    try { const c = decodeSave(polluted); ok = !!c.dungeons.length; } catch (e) { msg = (e as Error).message; }
    const huge = text.replace(/"gold":[0-9.e+]+/, '"gold":1e308').replace(/"gems":[0-9]+/, '"gems":1e308');
    const hc = decodeSave(huge);
    let deep = '['.repeat(200_000) + ']'.repeat(200_000);
    let deepMsg: string | null = null;
    try { decodeSave(deep); } catch (e) { deepMsg = (e as Error).message; }
    deep = '';
    log('save decoder', { pollutedLoads: ok, msg, objectProto: ({} as Record<string, unknown>).polluted ?? null, hugeGold: hc.gold, hugeGems: hc.gems, deep: deepMsg, saveBytes: text.length });
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('VERA-12 Exit Interview vouchers also roll in division tracks (a second frontier)', () => {
    let c = investorBuyout(mid, 0);
    const count = (x: CompanyState, raids: number, n0 = 1) => {
      let wins = 0, vouchers = 0, n = n0;
      for (let i = 0; i < raids; i++) {
        const held = x.exitVouchers ?? 0;
        x = arrange(x, n);
        const r = playGreedy(x, n); x = r.company; wins += r.won ? 1 : 0;
        if ((x.exitVouchers ?? 0) > held) vouchers++;
        if ((x.exitVouchers ?? 0) >= 3) x = { ...x, exitVouchers: 0 }; // spend them (hire) so the cap never blocks the count
        if (dungeonOf(x, n).cleared && x.dungeons.some(d => d.n === n + 1)) n++;
      }
      return { raids, wins, vouchers, reachedDungeon: n };
    };
    c = { ...c, monsters: mid.monsters }; // the post-buyout crew at its old levels (an upper bound for a strong crew)
    const hq = count(c, 40);
    const kitchen = count(switchDivision(c, 'kitchen', 0), 40);
    log('vouchers per 40 raids', { hqAfterBuyout: hq, kitchenDivision: kitchen });
  });

  it('VERA-13 a turn-0 Leave re-rolls the attempt: carried-gear count (party file) and the first die (Red Tape bar) are visible first', () => {
    let c = arrange(mid, 8);
    const counts: number[] = [];
    let leaves = 0;
    for (let i = 0; i < 200; i++) {
      c = startRaid(dismissOutcome(c), 8);
      counts.push(c.raid!.heroes.reduce((t, h) => t + h.gear.length, 0));
      const g = c.gold, tav = c.tavern.refresh; c = abandonRaid(c); leaves++;
      if (c.gold !== g || c.tavern.refresh !== tav) throw new Error('turn-0 Leave cost or refreshed something');
    }
    const max = Math.max(...counts), mean = counts.reduce((a, b) => a + b, 0) / counts.length;
    log('D8 party: items carried over 200 turn-0 Leaves', { mean: +mean.toFixed(2), max, shareAtMax: +(counts.filter(x => x === max).length / counts.length).toFixed(2), leavesPerMax: +(counts.length / counts.filter(x => x === max).length).toFixed(1) });
  });

  it('VERA-14 Remodel fuzz: random edit sequences never create levels, gold or permits', () => {
    const n = 6;
    const mass = (c: CompanyState) => { const d = dungeonOf(c, n); const s = stockOf(d); return d.tiles.reduce((t, x) => t + (x.kind === 'trap' || x.kind === 'minion_room' ? Math.max(0, x.level - (x.fit ?? 0) - 1) : 0), 0) + [...s.minion_room, ...s.trap].reduce((t, v) => t + v - 1, 0); };
    const start = { ...mid, gold: 2_000_000 };
    const m0 = mass(start), g0 = start.gold;
    let worst = { mass: 0, gold: -Infinity, permits: 0 }, applied = 0, refused = 0;
    for (let k = 0; k < 400; k++) {
      const rng = createRng('vera-fuzz', String(k));
      let c: CompanyState = start;
      for (let step = 0; step < 25; step++) {
        const size = dungeonOf(c, n).tiles.length, slot = () => 1 + Math.floor(rng.nextFloat() * (size - 1));
        const roll = rng.nextFloat();
        const op: RemodelOp = roll < 0.3 ? { op: 'swap', a: slot(), b: slot() } : roll < 0.55 ? { op: 'buy', id: COMPONENTS[Math.floor(rng.nextFloat() * COMPONENTS.length)]!.id, slot: slot() }
          : roll < 0.8 ? { op: 'remove', slot: slot() } : roll < 0.92 ? { op: 'fit', slot: slot() } : roll < 0.97 ? { op: 'reset' } : { op: 'apply', code: exportLayout(dungeonOf(start, n)) };
        try { c = applyOp(c, n, op); applied++; } catch { refused++; }
        worst = { mass: Math.max(worst.mass, mass(c) - m0), gold: Math.max(worst.gold, c.gold - g0), permits: Math.max(worst.permits, permitsSpent(dungeonOf(c, n)) - permitAllowance(n)) };
      }
    }
    log('400 random sequences x 25 edits on D6', { applied, refused, maxLevelGain: worst.mass, maxGoldGain: worst.gold, maxPermitOverspend: worst.permits });
    expect(worst.mass).toBeLessThanOrEqual(0); expect(worst.gold).toBeLessThanOrEqual(0); expect(worst.permits).toBeLessThanOrEqual(0);
  });
});
