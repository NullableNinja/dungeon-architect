// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../../../src/v04/engine/company';
import { decodeSave, encodeSave } from '../../../src/v04/engine/save';
import { exportCode, readCode } from '../../../src/v04/engine/saveTransfer';
import { chooseBuild, chooseMemo, choosePath, dismissOutcome, isSkillOffer, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../../../src/v04/engine/raid';
import { directorCombatant, auraPower } from '../../../src/v04/engine/directors';
import { pendingIncome, claimIncome } from '../../../src/v04/engine/dungeon';
import { addXp } from '../../../src/v04/engine/actions';
import { switchDivision } from '../../../src/v04/engine/divisions';
import { deptAt, vouchersHeld } from '../../../src/v04/engine/siteVisitSave';
import { EMPIRE_RULES, branchTakings } from '../../../src/v04/engine/branchRules';
import { migrateBranches } from '../../../src/v04/engine/branches';
import { openChest } from '../../../src/v04/engine/treasury';
import { badNumbers, invariants } from '../rex-helpers';

/**
 * Vera v0.22 exploit/economy audit, part 2: save-code import/export (saveTransfer, saveGuard, save, siteVisitSave).
 *   VERA22_PROBES=1 npx vitest run tests/audit-probes/vera22/save-codes.test.ts --reporter=verbose --silent=false
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA22_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const DIR = 'tests/fixtures/saves';
const raw = (file: string) => JSON.parse(readFileSync(`${DIR}/${file}`, 'utf8')) as { format: string; version: number; company: Record<string, any> };
const load = (env: unknown) => { const r = readCode(JSON.stringify(env)); if (!r.ok) throw new Error(`refused: ${r.message}`); return r.company; };
const H = 3_600_000;

function playOut(c: CompanyState): CompanyState {
  for (let guard = 0; guard < 600 && c.raid; guard++) {
    const r = c.raid;
    if (r.stage === 'roll') c = rollDie(c);
    else if (r.stage === 'battle') c = resolveRaidBattle(c);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer!.find(isSkillOffer) ?? r.offer![0]!);
    else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0);
    else c = choosePath(c, r.fork!.options[0]!);
  }
  return c;
}

describe.skipIf(!ON)('vera22 save codes', () => {
  it('SG1 a Director level / tenure in a code is not clamped: compounding Lord stats and the Vault pot go non-finite', () => {
    const rows: Record<string, unknown> = {};
    for (const level of [25, 3000, 1e6, 1e308]) {
      const env = raw('8h.json');
      env.company.directors = env.company.directors.map((d: any) => (d.id === 'vault' ? { ...d, level, tenure: level === 1e308 ? 1e308 : 0 } : d));
      env.company.dungeons[5].director = 'vault'; // seat the Vault Lord in the frontier (D6)
      let c = load(env);
      const dir = c.directors!.find(d => d.id === 'vault')!;
      const body = directorCombatant(c, c.dungeons[5]!);
      c = c.lastOutcome ? dismissOutcome(c) : c;
      const started = startRaid(c, 6);
      let after: CompanyState | null = null, threw: string | null = null;
      try { after = playOut(started); } catch (e) { threw = (e as Error).message.slice(0, 80); }
      rows[String(level)] = {
        storedLevel: dir.level, tenure: dir.tenure, aura: auraPower(dir), lordHp: body?.stats.hp, lordAtk: body?.stats.atk,
        pot: started.raid!.pot, goldBefore: c.gold, goldAfter: after?.gold, won: after?.lastOutcome?.won, threw,
        bad: after ? badNumbers(after).slice(0, 4) : [],
      };
    }
    log('SG1', rows);
  });

  it('SG2 a parked division track is not shape-checked: supervisor level 1e308 in parked HQ goes live on Switch, Collect banks Infinity', () => {
    const env = raw('state-division.json');
    env.company.raid = null; // between raids
    const hq = env.company.divisions.hq;
    hq[0] = { ...hq[0], cleared: true, manager: { level: 1e308 }, lastClaim: 0, tiles: hq[0].tiles.map((t: any) => ({ ...t, level: 1e308 })) };
    hq.push({ ...hq[0], n: 5000, manager: { level: 'lots' } }); // a dungeon number past MAX_DUNGEON, a string level
    const c = load(env);
    const parked = c.divisions!.hq!;
    const live = switchDivision(c, 'hq', 2 * H);
    const d1 = live.dungeons.find(d => d.n === 1)!;
    const inc = pendingIncome({ ...live, lastActive: 2 * H }, d1, 2 * H);
    let claimed: CompanyState | null = null, threw: string | null = null;
    try { claimed = claimIncome({ ...live, lastActive: 2 * H }, 1, 2 * H, addXp); } catch (e) { threw = (e as Error).message; }
    const reloaded = claimed ? decodeSave(encodeSave(claimed)) : null;
    log('SG2', {
      parked: parked.map(d => ({ n: d.n, mgr: d.manager?.level, tile1: d.tiles[1]?.level })),
      liveAfterSwitch: live.dungeons.map(d => ({ n: d.n, mgr: d.manager?.level })),
      pending: { gold: inc.gold, souls: inc.souls, xp: inc.xp }, goldAfterCollect: claimed?.gold, threw,
      bad: claimed ? badNumbers(claimed).slice(0, 4) : [], goldAfterReload: reloaded?.gold,
      reloadDungeons: reloaded?.dungeons.map(d => ({ n: d.n, mgr: d.manager?.level })),
    });
  });

  it('SG3 Competitor Analysis fields: Intel, vouchers, nextAt, huge arrays; dept.last passes through raw', () => {
    const base = raw('8h.json');
    const cases: Record<string, unknown> = {
      intelHuge: 1e308, intelNeg: -1, intelStr: '5', intelFrac: 2.7,
    };
    const out: Record<string, unknown> = {};
    for (const [k, intel] of Object.entries(cases)) {
      const env = structuredClone(base);
      env.company.siteVisits = { vouchers: 2, nextAt: null, started: 1, filed: 1, chapters: 1, best: {}, agents: {}, intel, intelPoints: intel };
      const c = load(env);
      out[k] = { intel: c.siteVisits?.intel, intelPoints: c.siteVisits?.intelPoints };
    }
    for (const vouchers of [-5, 1e308, '3', 2.5]) {
      const env = structuredClone(base);
      env.company.siteVisits = { vouchers, nextAt: 0, started: 0, filed: 0, chapters: 99, best: { 1: 1e9, 999: 5 }, agents: {}, intel: 0 };
      const c = load(env);
      out[`vouchers=${vouchers}`] = { stored: c.siteVisits?.vouchers, nextAt: c.siteVisits?.nextAt, chapters: c.siteVisits?.chapters, best: c.siteVisits?.best, heldAtT0: vouchersHeld(c, 0), heldAt1e15: deptAt(c, 1e15)?.vouchers };
    }
    // Huge arrays: 200k Field Kit items, 200k roster entries, 200k briefs.
    const env = structuredClone(base);
    const big = 200_000;
    env.company.siteVisits = {
      vouchers: 1, nextAt: null, started: 0, filed: 0, chapters: 1, best: {}, agents: {}, intel: 0,
      items: Array.from({ length: big }, (_, i) => ({ u: `k${i}`, d: 'kit_x', g: 9 })),
      roster: Array.from({ length: big }, (_, i) => ({ card: `c${i}`, cls: 'knight', name: 'n', look: 'l' })),
      briefs: { daily: Array.from({ length: big }, (_, i) => ({ u: i, k: 'reach', n: 1, intel: 100, ch: 1 })), weekly: [], nextDay: 0, nextWeek: 0, dealt: 0 },
      last: { agent: { name: 'Mallory', cls: 'knight' }, day: { evil: true }, gold: 'all of it', build: 'not-an-array', intelPoints: 1e308, re: -1 },
    };
    const t0 = performance.now();
    const c = load(env);
    const ms = Math.round(performance.now() - t0);
    out.huge = { ms, items: c.siteVisits?.items?.length ?? 0, roster: c.siteVisits?.roster?.length ?? 0, daily: c.siteVisits?.briefs?.daily.length, lastKept: c.siteVisits?.last, badInState: badNumbers(c).length };
    log('SG3', out);
  });

  it('SG4 Exit Interview vouchers, temps, duplicated monster uids and double posts', () => {
    const out: Record<string, unknown> = {};
    for (const v of [-3, 1e308, '5', 2.9]) {
      const env = raw('8h.json');
      env.company.exitVouchers = v;
      out[`exitVouchers=${v}`] = load(env).exitVouchers;
    }
    const env = raw('8h.json');
    const m0 = env.company.monsters[0];
    env.company.monsters = [...env.company.monsters, { ...m0, level: 999, type: 'archdemon_vp' }, { ...m0 }];
    env.company.dungeons[0].temps = { 'room:3': -4, 'boss:final': 1e308, junk: '7' };
    const d0 = env.company.dungeons[0];
    const someRoom = Object.keys(d0.rooms)[0];
    if (someRoom) env.company.dungeons[1].bosses.final = [...env.company.dungeons[1].bosses.final, ...d0.rooms[someRoom]]; // post the same uids twice
    const c = load(env);
    out.dupMonsters = { before: env.company.monsters.length, after: c.monsters.length, keptFirst: c.monsters[0]!.level === m0.level };
    out.temps = c.dungeons[0]!.temps ?? null;
    out.invariants = invariants(c);
    log('SG4', out);
    expect(invariants(c)).toEqual([]);
  });

  it('SG5 branchRules flag: forced on, a string, removed (with EMPIRE_RULES.branches switched on for the probe)', () => {
    const was = EMPIRE_RULES.branches;
    try {
      EMPIRE_RULES.branches = true;
      const levels = (c: CompanyState) => c.dungeons.filter(d => d.manager).map(d => `${d.n}:L${d.manager!.level}g${(d.manager as { grade?: number }).grade ?? 0}`);
      const takings = (c: CompanyState) => Math.round(c.dungeons.filter(d => d.manager).reduce((t, d) => t + branchTakings(d.n, d.manager!.level, (d.manager as { grade?: number }).grade ?? 0), 0));
      const honest = load(raw('8h.json'));
      const forced = raw('8h.json'); forced.company.branchRules = 1;
      const f = load(forced);
      const again = raw('8h.json'); again.company = { ...JSON.parse(encodeSave(honest)).company, branchRules: '1' };
      const twice = load(again);
      log('SG5', {
        honest: { flag: honest.branchRules, levels: levels(honest), takingsPerH: takings(honest) },
        forcedFlag: { flag: f.branchRules, levels: levels(f), takingsPerH: takings(f) },
        stringFlagReMigrates: { flag: twice.branchRules, levels: levels(twice), takingsPerH: takings(twice) },
        idempotentOnRealFlag: JSON.stringify(levels(migrateBranches(honest))) === JSON.stringify(levels(honest)),
      });
    } finally { EMPIRE_RULES.branches = was; }
  });

  it('SG6 huge crew / inventory / tiles / seen: import time, and an oversized board survives', () => {
    const out: Record<string, unknown> = {};
    {
      const env = raw('8h.json');
      const m0 = env.company.monsters[0], i0 = env.company.inventory[0] ?? { defId: 'mop_of_malice', rarity: 'common', level: 1 };
      env.company.monsters = Array.from({ length: 50_000 }, (_, k) => ({ ...m0, uid: `m:${10_000 + k}`, gear: {} }));
      env.company.inventory = Array.from({ length: 50_000 }, (_, k) => ({ ...i0, uid: `i:${90_000 + k}` }));
      env.company.seen = Array.from({ length: 500_000 }, (_, k) => `s${k % 1000}`);
      const t0 = performance.now(); const c = load(env); const ms = Math.round(performance.now() - t0);
      const t1 = performance.now(); let ok = true; try { openChest({ ...c, gems: 1000 }, 'rare'); } catch { ok = false; } const chestMs = Math.round(performance.now() - t1);
      out.bigCrew = { ms, monsters: c.monsters.length, inventory: c.inventory.length, seen: c.seen.length, chestMs, chestOk: ok };
    }
    {
      const env = raw('8h.json');
      const d = env.company.dungeons[0];
      const rooms = d.tiles.filter((t: any) => t.kind === 'minion_room' || t.kind === 'trap');
      d.tiles = [d.tiles[0], ...Array.from({ length: 2000 }, () => rooms.map((t: any) => ({ ...t })) ).flat()];
      const honest = load(raw('8h.json'));
      const t0 = performance.now(); const c = load(env); const ms = Math.round(performance.now() - t0);
      const now = honest.dungeons[0]!.lastClaim + H;
      const a = pendingIncome({ ...honest, lastActive: now }, honest.dungeons[0]!, now).gold;
      const b = pendingIncome({ ...c, lastActive: now }, c.dungeons[0]!, now).gold;
      out.bigBoard = { ms, tiles: c.dungeons[0]!.tiles.length, honestTiles: honest.dungeons[0]!.tiles.length, goldPerHourHonest: a, goldPerHourBigBoard: b };
    }
    log('SG6', out);
  });

  it('SG7 re-check V1-02 (checkpoint), V1-03 (wrapped / quoted codes), V1-10 (string version)', () => {
    const c0 = decodeSave(readFileSync(`${DIR}/8h.json`, 'utf8'));
    const base = c0.lastOutcome ? dismissOutcome(c0) : c0;
    const code = exportCode(base, { at: 0 });
    const n = base.dungeons.filter(d => !d.cleared).at(-1)!.n;
    const once = playOut(startRaid(base, n));
    const back = readCode(code); if (!back.ok) throw new Error('refused');
    const twice = playOut(startRaid(back.company, n));
    const chestA = openChest({ ...base, gems: 100 }, 'rare').items.map(i => `${i.defId}/${i.rarity}`);
    const chestB = openChest({ ...(readCode(code) as { company: CompanyState }).company, gems: 100 }, 'rare').items.map(i => `${i.defId}/${i.rarity}`);
    const small = exportCode(decodeSave(readFileSync(`${DIR}/3h.json`, 'utf8')), { at: 0 });
    const wrap = (s: string, w: number, eol: string, prefix = '') => prefix + s.replace(new RegExp(`(.{${w}})`, 'g'), `$1${eol}${prefix}`);
    const verdict = (s: string) => { const r = readCode(s); return r.ok ? 'ok' : `${r.reason}`; };
    const env = JSON.parse(small);
    const v = (x: unknown) => verdict(JSON.stringify({ ...env, version: x }));
    log('SG7', {
      V1_02: { gold1: once.lastOutcome?.gold, gold2: twice.lastOutcome?.gold, sameRaid: once.lastOutcome?.gold === twice.lastOutcome?.gold, sameChest: JSON.stringify(chestA) === JSON.stringify(chestB) },
      V1_03: { lf76: verdict(wrap(small, 76, '\n')), crlf998: verdict(wrap(small, 998, '\r\n')), quoted76: verdict(wrap(small, 76, '\n', '> ')), spaceWrap: verdict(wrap(small, 76, ' \n')) },
      V1_10: { '"3"': v('3'), '"2"': v('2'), '"2" message': (readCode(JSON.stringify({ ...env, version: '2' })) as { message?: string }).message, '3': v(3), '"1e309"': v('1e309'), 'null': v(null) },
    });
  });
});
