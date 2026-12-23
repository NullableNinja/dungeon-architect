import { beforeAll, describe, it } from 'vitest';
import type { CompanyState } from '../../src/v04/engine/company';
import { arrange, playRaid, simulatePacing } from '../../src/v04/engine/simulate';
import { buyAttribute, levelItem, levelItemCost } from '../../src/v04/engine/actions';
import { dungeonOf, newDungeon, upgradePrice, upgradeTile } from '../../src/v04/engine/dungeon';
import { attributeCost, rankCap } from '../../src/v04/engine/economy';
import { CORES } from '../../src/v04/engine/types';
import { SYNERGY_TUNING, synergiesOf, synergyIncomeMult } from '../../src/v04/engine/franchise';
import { autoRemodel } from '../../src/v04/engine/remodel';
import { assignDirector, directorStats } from '../../src/v04/engine/directors';
import { companyBonus, monsterStats } from '../../src/v04/engine/stats';
import { goldFind, startRaid } from '../../src/v04/engine/raid';
const startRaidHp = (c: CompanyState, n: number) => startRaid(c, n).raid!.heroes.map(h => h.maxHp);
import { heroScale, raidPot, incomePerHour, managerCost } from '../../src/v04/engine/data05';
import { buyoutShares } from '../../src/v04/engine/buyout';
import { claimablePages, pageProgress, PAGE_IDS } from '../../src/v04/engine/album';
import { talentBonus } from '../../src/v04/engine/talents';
import { CAREER_PATHS } from '../../src/v04/engine/careers';
import { hoardCapGold } from '../../src/v04/engine/shift';

/**
 * docs/audits/2026-12-24-marcus-systems.md (Marcus: systems design review, v0.9.1). Report-only probes M-01 to M-10; each prints the
 * numbers the review quotes. Skipped in the normal suite:
 *   MARCUS_PROBES=1 npx vitest run tests/audit-probes/marcus-probes.test.ts --silent=false
 * Gameplay code is not changed by this review. The long policy study lives in tools/sim/marcus.sim.ts.
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.MARCUS_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const AGES = (process.env.MARCUS_AGES ?? '3,6,12,20').split(',').map(Number);
const RAIDS = Number(process.env.MARCUS_RAIDS ?? 24);
const companies: Record<number, CompanyState> = {};
const frontierOf = (c: CompanyState) => (c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!).n;

/** Win rate and mean hero HP removed over `RAIDS` paired frontier raids (same raid counters, so the same seeds). */
function trial(c0: CompanyState, n = frontierOf(c0), tweak?: (c: CompanyState) => CompanyState) {
  let wins = 0, minutes = 0, heartFights = 0;
  for (let k = 0; k < RAIDS; k++) {
    let c: CompanyState = { ...c0, raid: null, lastOutcome: null, counters: { ...c0.counters, raids: c0.counters.raids + k } };
    c = arrange(c, n);
    if (tweak) c = tweak(c);
    const r = playRaid(c, n);
    wins += r.won ? 1 : 0; minutes += r.seconds / 60;
    if (r.company.lastOutcome && r.shape.battles > 0 && r.won) heartFights += 0;
  }
  return { winPct: Math.round((1000 * wins) / RAIDS) / 10, minPerRaid: Math.round((10 * minutes) / RAIDS) / 10, heartFights };
}

describe.skipIf(!ON)('Marcus probes', () => {
  beforeAll(() => { for (const h of AGES) companies[h] = simulatePacing('pace-a', h).company; }, 600_000);

  it('M-01 standard boards and the Remodel synergy income cap', () => {
    const rows: unknown[] = [];
    for (const n of [1, 2, 3, 4, 5, 6, 8, 10, 12, 15]) {
      const counts: number[] = [], capped: number[] = [];
      for (const s of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']) {
        const d = newDungeon(`syn-${s}`, n);
        counts.push(synergiesOf(d).length); capped.push(synergyIncomeMult(d) >= 1.16 ? 1 : 0);
      }
      counts.sort((a, b) => a - b);
      rows.push({ n, synergiesMedian: counts[5], min: counts[0], max: counts[9], atCapShare: capped.reduce((a, b) => a + b, 0) / 10 });
    }
    log('M-01 synergies on untouched standard boards (10 seeds)', rows);
  });

  it('M-02 where the next hour of gold goes: tiles, training or gear (paired frontier raids)', () => {
    for (const h of AGES) {
      const c0 = companies[h]!, n = frontierOf(c0);
      const d0 = dungeonOf(c0, n);
      // Budget: what the stock simulator banks in about an hour at this age: one first-raid pot × 12 (5 min raids).
      const budget = raidPot(n, 1, false) * 12;
      const rich = { ...c0, gold: c0.gold + budget };
      let tiles = rich; let spentT = 0;
      for (let g = 0; g < 2000; g++) {
        const d = dungeonOf(tiles, n);
        const opts = d.tiles.map((t, i) => ({ t, i })).filter(({ t }) => t.kind === 'trap' || t.kind === 'minion_room').map(({ i }) => ({ i, p: upgradePrice(tiles, n, i) })).sort((a, b) => a.p - b.p);
        if (!opts.length || spentT + opts[0]!.p > budget) break;
        tiles = upgradeTile(tiles, n, opts[0]!.i); spentT += opts[0]!.p;
      }
      let train = rich; let spentA = 0, levels = 0;
      for (let g = 0; g < 2000; g++) {
        const core = [...CORES].filter(k => train.attributes[k] < rankCap(train.rank)).sort((a, b) => train.attributes[a] - train.attributes[b])[0];
        if (!core) break;
        const p = attributeCost(train.attributes[core] + 1, train.rank);
        if (spentA + p > budget) break;
        train = buyAttribute(train, core); spentA += p; levels++;
      }
      let gear = rich; let spentG = 0, gl = 0;
      const worn = () => gear.monsters.flatMap(m => Object.values(m.gear)).filter((u): u is string => !!u);
      for (let g = 0; g < 4000; g++) {
        const items = worn().map(u => gear.inventory.find(i => i.uid === u)!).filter(i => i && i.level < 100);
        const pick = items.map(i => ({ i, p: levelItemCost(i) })).filter(x => x.p.bones <= gear.bones).sort((a, b) => a.p.gold - b.p.gold)[0];
        if (!pick || spentG + pick.p.gold > budget) break;
        try { gear = levelItem(gear, pick.i.uid); spentG += pick.p.gold; gl++; } catch { break; }
      }
      log(`M-02 age ${h} h, frontier D${n}, budget ${budget}`, {
        tilesBefore: d0.tiles.filter(t => t.kind === 'trap' || t.kind === 'minion_room').map(t => t.level),
        base: trial(c0, n), tiles: { spent: spentT, ...trial(tiles, n) },
        training: { spent: spentA, levels, cappedAtRank: spentA < budget * 0.5, ...trial(train, n) },
        gear: { spent: spentG, levels: gl, ...trial(gear, n) },
      });
    }
  }, 600_000);

  it('M-03 what decides a raid: crew stats vs board (sensitivity)', () => {
    for (const h of AGES) {
      const c0 = companies[h]!, n = frontierOf(c0);
      const strong = (c: CompanyState) => ({ ...c, shares: (c.shares ?? 0) + 50 }); // +100% monster stats (also gold/XP)
      const weak = (c: CompanyState) => ({ ...c, monsters: c.monsters.map(m => ({ ...m, level: Math.max(1, Math.floor(m.level / 2)) })) });
      const noTraps = (c: CompanyState) => ({ ...c, dungeons: c.dungeons.map(d => (d.n === n ? { ...d, tiles: d.tiles.map(t => (t.kind === 'trap' ? { ...t, level: 1 } : t)) } : d)) });
      const traps10 = (c: CompanyState) => ({ ...c, dungeons: c.dungeons.map(d => (d.n === n ? { ...d, tiles: d.tiles.map(t => (t.kind === 'trap' ? { ...t, level: t.level + 10 } : t)) } : d)) });
      log(`M-03 age ${h} h D${n}`, { base: trial(c0, n), crewStats2x: trial(c0, n, strong), crewHalfLevels: trial(c0, n, weak), trapsToLv1: trial(c0, n, noTraps), trapsPlus10: trial(c0, n, traps10) });
    }
  }, 600_000);

  it('M-04 Directors: the free unit the simulator never seats', () => {
    for (const h of AGES) {
      const c0 = companies[h]!, n = frontierOf(c0);
      const dirs = c0.directors ?? [];
      const crew = c0.monsters.map(m => monsterStats(c0, m)).sort((a, b) => b.atk + b.mag - a.atk - a.mag);
      const best = crew[0];
      const rows: Record<string, unknown> = {};
      for (const d of dirs) {
        const s = directorStats(c0, d);
        rows[d.id] = { level: d.level, tenure: d.tenure, hp: Math.round(s.hp), atk: Math.round(s.atk), ...trial(c0, n, c => assignDirector(c, n, d.id)) };
      }
      log(`M-04 age ${h} h D${n}`, { base: trial(c0, n), directors: rows, bestCrew: best ? { hp: Math.round(best.hp), atk: Math.round(best.atk), mag: Math.round(best.mag) } : null, souls: c0.souls });
    }
  }, 600_000);

  it('M-05 curves: hero power, pots, supervisor income, buyout shares and the Hoard cap', () => {
    const rows = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 30, 40, 55, 70, 90, 97, 98].map(n => ({
      n, heroScale: heroScale(n, 1).toExponential(2), heroVsD1: (heroScale(n, 1) / heroScale(1, 1)).toExponential(2), pot: raidPot(n, 1, false),
      supervisorBase: Math.round(incomePerHour(n, 20, 5, 10, 1)), supervisorCost: managerCost(n),
      shares: buyoutShares({ dungeons: Array.from({ length: n }, (_, i) => ({ n: i + 1, cleared: true })) } as unknown as CompanyState),
    }));
    log('M-05 curves', rows);
    const h = AGES.at(-1)!;
    log(`M-05 hoard cap at ${h} h company`, { hoardCap: hoardCapGold(companies[h]!), gold: companies[h]!.gold });
  });

  it('M-06 Case Files waiting at the first buyout, Strategy Board and careers on the simulated company', () => {
    for (const h of AGES) {
      const c = companies[h]!;
      log(`M-06 age ${h} h`, {
        pagesComplete: PAGE_IDS.filter(id => pageProgress(c, id).complete).length, pages: PAGE_IDS.length, claimable: claimablePages(c).length,
        pageProgress: Object.fromEntries(PAGE_IDS.map(id => { const p = pageProgress(c, id); return [id, `${p.owned}/${p.total}`]; })),
        talents: c.talents, talentEffects: talentBonus(c), souls: c.souls, gems: c.gems, bones: c.bones,
        careers: c.monsters.filter(m => m.career).map(m => m.career), rank: c.rank, monsters: c.monsters.length,
      });
    }
    // Career decision space: effect kinds per type.
    const kinds: Record<string, number> = {};
    for (const paths of Object.values(CAREER_PATHS)) for (const p of paths) for (const e of p.effects) kinds[e.kind] = (kinds[e.kind] ?? 0) + 1;
    log('M-06 career effect kinds across all paths', kinds);
  });

  it('M-07 a crew of level-1 monsters with no gear vs the simulated crew (same boards)', () => {
    for (const h of AGES) {
      const c0 = companies[h]!, n = frontierOf(c0);
      const rookies = (c: CompanyState) => ({ ...c, monsters: c.monsters.map(m => ({ ...m, level: 1, xp: 0, gear: {}, career: undefined })) });
      const roomsLv1 = (c: CompanyState) => ({ ...c, dungeons: c.dungeons.map(d => (d.n === n ? { ...d, tiles: d.tiles.map(t => (t.kind === 'minion_room' ? { ...t, level: 1 } : t)) } : d)) });
      log(`M-07 age ${h} h D${n}`, { base: trial(c0, n), rookiesNoGear: trial(c0, n, rookies), roomsToLv1: trial(c0, n, roomsLv1) });
    }
  }, 600_000);

  it('M-08 the gold-find faucet: company luck and souls plus every staffed monster\'s gear, uncapped', () => {
    for (const h of AGES) {
      const c0 = companies[h]!, n = frontierOf(c0);
      const c = arrange(c0, n), d = dungeonOf(c, n);
      const staff = new Set([...Object.values(d.rooms).flat(), ...d.bosses.mini, ...d.bosses.mid, ...d.bosses.final]);
      const perMonster = c.monsters.filter(m => staff.has(m.uid)).map(m => Math.round(monsterStats(c, m).goldfind)).sort((a, b) => b - a);
      log(`M-08 age ${h} h D${n}`, { goldFindPct: Math.round(goldFind(c, d)), company: Math.round(companyBonus(c).goldfind), staff: perMonster.length, staffGear: perMonster.reduce((a, b) => a + b, 0), top: perMonster.slice(0, 5), luck: c.attributes.luck, soulGoldfind: c.soulLevels.goldfind });
    }
  }, 600_000);

  it('M-09 the hero curve overflows at Dungeon 98 (reachable at ~45-60 h of play)', () => {
    const c0 = companies[AGES.at(-1)!]!;
    for (const n of [96, 97, 98, 99]) {
      let c: CompanyState = { ...c0, raid: null, lastOutcome: null, dungeons: [...c0.dungeons.map(d => ({ ...d, cleared: true })), newDungeon(`${c0.seed}:d${n}`, n)].map(d => (d.n === n ? d : d)) };
      c = { ...c, dungeons: c.dungeons.map((d, i, all) => (i === all.length - 1 ? { ...d, n } : d)) };
      c = arrange(c, n);
      let out: unknown;
      try {
        const r = playRaid(c, n);
        const o = r.company.lastOutcome;
        out = { won: r.won, rolls: r.shape.rolls, battles: r.shape.battles, gold: o?.gold, souls: o?.souls, goldBanked: r.company.gold, heroHp: (startRaidHp(c, n)) };
      } catch (e) { out = { error: String(e) }; }
      log(`M-09 D${n}`, out);
    }
  }, 600_000);

  it('M-10 Remodel: what the designing player\'s trap wall is worth, and how much of it is Chain Reaction', () => {
    const tuning = SYNERGY_TUNING as { chainPct: number };
    const chain = tuning.chainPct;
    for (const h of AGES) {
      const c0 = companies[h]!, n = frontierOf(c0);
      const designed = autoRemodel(c0, n, 0);
      const d0 = dungeonOf(c0, n), d1 = dungeonOf(designed, n);
      const traps = (d: typeof d0) => d.tiles.filter(t => t.kind === 'trap').length;
      const withChain = trial(designed, n);
      tuning.chainPct = 0;
      const noChain = trial(designed, n), baseNoChain = trial(c0, n);
      tuning.chainPct = chain;
      log(`M-10 age ${h} h D${n}`, { trapsBefore: traps(d0), trapsAfter: traps(d1), synergiesBefore: synergiesOf(d0).length, synergiesAfter: synergiesOf(d1).length,
        chainsAfter: synergiesOf(d1).filter(x => x.id === 'chain_reaction').length, goldSpent: c0.gold - designed.gold,
        base: trial(c0, n), baseNoChain, remodelled: withChain, remodelledNoChain: noChain });
    }
  }, 600_000);
});
