// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../../../src/v04/engine/company';
import { decodeSave, encodeSave } from '../../../src/v04/engine/save';
import { chooseBuild, chooseMemo, choosePath, finishRaid, pickOffer, resolveRaidBattle, rollDie, startRaid, type RaidState } from '../../../src/v04/engine/raid';
import { PETTY_CASH, afterRaidPettyCash, dealEnvelopes, openEnvelope } from '../../../src/v04/engine/pettyCash';
import {
  PROJECTS, bestDungeon, clockIn, clockOut, crewStamina, deepestCleared, fileOvertime, floorParty, floorPay, projectsOpen, raiderFor, startOvertime, startTakeover, takeoverPct, takeoverRoll, ticketsAt,
} from '../../../src/v04/engine/projects';
import { acceptReview, chestSoulsAt, chestsReady, claimStarChest, dungeonStars, pageOf, reviewsDue, starReplayBlock, startStarReplay, starParties, type StarBook } from '../../../src/v04/engine/stars';
import { partiesToClear, raidPot } from '../../../src/v04/engine/data05';
import { badNumbers } from '../rex-helpers';

/**
 * Vera-22 Package A probes (results, stars, Projects, Petty Cash). Report-only; skipped in the normal suite:
 *   VERA22_PROBES=1 npx vitest run tests/audit-probes/vera22/pkg-a-results.test.ts --reporter=verbose --silent=false
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA22_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const DIR = 'tests/fixtures/saves';
const load = (f: string) => decodeSave(readFileSync(`${DIR}/${f}`, 'utf8') as string);
const NOW = Date.UTC(2026, 11, 25, 12);
const DAY = 86_400_000;

/** Play the raid in progress to its end (simulate.ts's playRaid loop, first options). */
function playOut(c: CompanyState): CompanyState {
  for (let g = 0; g < 600 && c.raid; g++) {
    const r = c.raid;
    if (r.stage === 'roll') c = rollDie(c, 0);
    else if (r.stage === 'battle') c = resolveRaidBattle(c);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!);
    else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0);
    else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
  }
  return c;
}
/** A company with Special Projects open: the 20 h save with D1–D6 marked cleared if needed. */
function projectsCompany(): CompanyState {
  const c = { ...load('20h.json'), raid: null, lastOutcome: null } as CompanyState;
  if (projectsOpen(c)) return c;
  return { ...c, dungeons: c.dungeons.map(d => (d.n <= PROJECTS.opensAt ? { ...d, cleared: true } : d)) };
}

/** Move the frontier's whole crew (boss rooms and rooms) into cleared dungeon n, so it can be replayed. */
function postAt(c: CompanyState, n: number): CompanyState {
  const from = c.dungeons.find(d => !d.cleared)!;
  return { ...c, dungeons: c.dungeons.map(d => (d.n === n ? { ...d, bosses: from.bosses, rooms: {} } : d.n === from.n ? { ...d, bosses: { mini: [], mid: [], final: [] }, rooms: {} } : d)) };
}

describe.skipIf(!ON)('vera22 Package A: survey', () => {
  it('A0 golden saves: deepest cleared, projects open, best dungeon, stars', () => {
    for (const f of ['1h.json', '3h.json', '8h.json', '20h.json', 'state-buyout.json']) {
      const c = load(f);
      log(f, { dungeons: c.dungeons.map(d => `${d.n}${d.cleared ? 'c' : ''}`), deepest: deepestCleared(c), open: projectsOpen(c), best: bestDungeon(c), stars: c.stars ? Object.keys(c.stars.d) : null, petty: c.pettyCash ?? null, proj: c.projects ?? null });
    }
  });
});

describe.skipIf(!ON)('vera22 Package A: Overtime', () => {
  it('A1 clockOut is not idempotent: a second Clock out (double activation, or Clock out after a lost floor) pays the bank again', () => {
    let c = startOvertime(projectsCompany(), NOW);
    for (let k = 0; k < 6 && !c.projects!.overtime!.done; k++) c = clockIn(c);
    const bank = c.projects!.overtime!.bank;
    const s0 = c.souls, b0 = c.bones ?? 0, i0 = c.inventory.length;
    const once = clockOut(c);
    const twice = clockOut(once);
    const thrice = clockOut(twice);
    log('A1', { floor: c.projects!.overtime!.floor, bank, soulsGain: [once.souls - s0, twice.souls - s0, thrice.souls - s0], bonesGain: [(once.bones ?? 0) - b0, (twice.bones ?? 0) - b0, (thrice.bones ?? 0) - b0], items: [once.inventory.length - i0, twice.inventory.length - i0], doneAfterFirst: once.projects!.overtime!.done });
    expect(twice.souls).toBe(once.souls); // fixed by VQ-25 (20261225-claude-qa-vera-006): before it, the bank paid again
  });
  it('A1b after a lost floor (clockIn pays the bank and sets done) the Clock out handler pays it again', () => {
    let c = startOvertime(projectsCompany(), NOW);
    for (let k = 0; k < 250 && !c.projects!.overtime!.done; k++) c = clockIn(c);
    const o = c.projects!.overtime!;
    const again = clockOut(c);
    log('A1b', { reachedFloor: o.floor - 1, bank: o.bank, extraSouls: again.souls - c.souls, extraBones: (again.bones ?? 0) - (c.bones ?? 0) });
    expect(again.souls).toBe(c.souls); // fixed by VQ-25: before it, the stale Clock out paid the bank again
  });
  it('A2 stamina reset by re-posting: swapping the boss crew between floors brings stamina back to 100%', () => {
    let c = startOvertime(projectsCompany(), NOW);
    for (let k = 0; k < 4 && !c.projects!.overtime!.done; k++) c = clockIn(c);
    const o = c.projects!.overtime!, n = o.n;
    const before = crewStamina(c, o, n);
    // Swap: the boss rooms' crew is replaced by bench monsters of this dungeon's rooms (or any unposted monsters).
    const d = c.dungeons.find(x => x.n === n)!;
    const bossUids = new Set((['mini', 'mid', 'final'] as const).flatMap(g => d.bosses[g]));
    const posted = new Set(c.dungeons.flatMap(x => [...(['mini', 'mid', 'final'] as const).flatMap(g => x.bosses[g]), ...Object.values(x.rooms).flat()]));
    const bench = c.monsters.filter(m => !posted.has(m.uid)).map(m => m.uid);
    const tired = [...bossUids].filter(u => (o.crewHp[u] ?? 1) < 1e9);
    log('A2 setup', { n, floor: o.floor, stamina: before, bossCrew: bossUids.size, bench: bench.length, crewHp: o.crewHp });
    // Rotate: give each boss room the same uids again but drop crewHp entries for a moved-out-and-in monster is not
    // possible; use a fresh monster uid scheme: clone the boss crew under new uids (what a bench swap amounts to).
    const clone = (uid: string) => `${uid}-swap`;
    const swapped: CompanyState = {
      ...c,
      monsters: [...c.monsters, ...c.monsters.filter(m => bossUids.has(m.uid)).map(m => ({ ...m, uid: clone(m.uid) }))],
      dungeons: c.dungeons.map(x => (x.n === n ? { ...x, bosses: { mini: x.bosses.mini.map(clone), mid: x.bosses.mid.map(clone), final: x.bosses.final.map(clone) } } : x)),
    };
    log('A2', { tired: tired.length, staminaBefore: before, staminaAfterSwap: crewStamina(swapped, o, n) });
  });
  it('A3 deep dungeons D200 / D1000: floor pay, floor party, raider and star chest souls stay finite', () => {
    const c = projectsCompany();
    for (const n of [50, 200, 1000, 3200]) {
      const pay = floorPay(n, 200), party = floorParty(c, n, 1, 200), r = raiderFor(c, n, 1);
      const out = { n, pay, partyHp: party.map(h => h.maxHp), partyAtk: party.map(h => h.stats.atk), raiderHp: r.maxHp, pct: takeoverPct({ dmg: r.maxHp / 2, maxHp: r.maxHp }), chest: [0, 1, 2].map(k => chestSoulsAt(n, k)), pot: raidPot(n, partiesToClear(n), true) };
      log(`A3 D${n}`, out);
      log(`A3 D${n} bad`, badNumbers(out));
    }
  });
  it('A4 tickets under clock skew: forward 3 days, spend, back 3 days: no refund, no extra', () => {
    const c = projectsCompany();
    const t0 = ticketsAt(c, NOW);
    const fwd = NOW + 3 * DAY;
    let x = startOvertime(c, fwd); x = clockOut(x); x = fileOvertime(x);
    const back = ticketsAt(x, NOW), later = ticketsAt(x, NOW + 1 * DAY), caughtUp = ticketsAt(x, fwd + DAY);
    log('A4', { t0, afterFwdSpend: ticketsAt(x, fwd), back, later, caughtUp, nan: ticketsAt(c, NaN), neg: ticketsAt(c, -1e15) });
  });
  it('A5 Takeover: start / file loops, crate count bounded, double roll after done is a no-op', () => {
    let c = startTakeover(projectsCompany(), NOW);
    for (let k = 0; k < 120 && !c.projects!.takeover!.done; k++) c = takeoverRoll(c);
    const t = c.projects!.takeover!;
    const again = takeoverRoll(c);
    log('A5', { turns: t.turn, pct: takeoverPct(t), milestones: t.milestones, crates: c.projects!.paid?.crates, againSame: again === c });
    expect(again).toBe(c);
  });
});

describe.skipIf(!ON)('vera22 Package A: Petty Cash', () => {
  /** A finished frontier win with a waiting envelope set (searched over raid counters). */
  function withEnvelopes(): CompanyState {
    const base = { ...load('8h.json'), raid: null, lastOutcome: null } as CompanyState;
    const front = base.dungeons.filter(d => !d.cleared).at(-1)!.n;
    for (let k = 0; k < 200; k++) {
      const c = { ...base, counters: { ...base.counters, raids: base.counters.raids + k } };
      let started: CompanyState;
      try { started = startRaid(c, front); } catch { continue; }
      const done = playOut(started);
      if (done.pettyCash?.pending) return done;
    }
    throw new Error('no envelope found');
  }
  it('A6 the three envelopes are fixed in the save before the pick: restoring a copy and picking again gives the best of three', () => {
    const c = withEnvelopes();
    const p = c.pettyCash!.pending!;
    const code = encodeSave(c);
    const golds = [0, 1, 2].map(i => openEnvelope(decodeSave(code), i).gold - c.gold);
    const firstPick = openEnvelope(decodeSave(code), 0);
    log('A6', { pot: p.pot, envelopes: p.envelopes, goldByPick: golds, seen: firstPick.pettyCash!.last!.envelopes.map(e => e.gold) });
    // Expected value of an honest pick vs the best of three (table EV per pot unit).
    const ev = PETTY_CASH.table.reduce((t, r) => t + r.p * r.value, 0);
    let best = 0; const N = 20000;
    for (let s = 0; s < N; s++) { const env = dealEnvelopes({ seed: `ev:${s}` } as RaidState, 1e6, false); best += Math.max(...env.map(e => e.gold)) / 1e6; }
    log('A6 EV', { honest: ev, bestOfThree: best / N, ratio: best / N / ev });
  });
  it('A7 double open is a no-op; open on two copies (two tabs) pays once in each copy', () => {
    const c = withEnvelopes();
    const a = openEnvelope(c, 1), b = openEnvelope(a, 1);
    log('A7', { first: a.gold - c.gold, second: b.gold - a.gold, same: a === b });
    expect(b).toBe(a);
  });
  it('A8 settle on a later raid: the envelope is never paid twice (afterRaidPettyCash twice on the same outcome)', () => {
    const c = withEnvelopes();
    const r = { seed: c.pettyCash!.pending!.key, dungeon: 5, replay: false } as RaidState;
    const once = afterRaidPettyCash(c, r);
    const twice = afterRaidPettyCash(once, r);
    log('A8', { gold: [c.gold, once.gold, twice.gold], opened: [c.pettyCash?.opened, once.pettyCash?.opened, twice.pettyCash?.opened], pending: !!twice.pettyCash?.pending });
  });
});

describe.skipIf(!ON)('vera22 Package A: stars', () => {
  it('A9 claim chest / review twice: the second throws', () => {
    const c0 = { ...load('20h.json'), raid: null, lastOutcome: null } as CompanyState;
    const n = c0.dungeons.filter(d => d.cleared && d.n >= 4).at(-1)?.n ?? 4;
    const page: Record<string, ['repelled', 'clean', 'par']> = {};
    for (let k = 1; k <= starParties(n); k++) page[String(k)] = ['repelled', 'clean', 'par'];
    const c: CompanyState = { ...c0, stars: { d: { [String(n)]: { p: page } } } as StarBook };
    log('A9 setup', { n, stars: dungeonStars(c, n), chests: chestsReady(c, n), reviews: reviewsDue(c, n) });
    const a = claimStarChest(c, n).company;
    let threw = 0;
    let x = a; for (let g = 0; g < 5; g++) { try { x = claimStarChest(x, n).company; } catch { threw++; } }
    let y = c; let rthrew = 0; for (let g = 0; g < 6; g++) { try { y = acceptReview(y, n, 'pay').company; } catch { rthrew++; } }
    log('A9', { chestsOpened: pageOf(x, n).chests, chestThrows: threw, reviews: pageOf(y, n).reviews, reviewThrows: rthrew, souls: x.souls - c.souls });
  });
  it('A10 a star replay of the champion party is a champion raid (2.5x pot, x3 souls) and repeats while one star is missing', () => {
    const c00 = { ...load('20h.json'), raid: null, lastOutcome: null } as CompanyState;
    const d = c00.dungeons.filter(x => x.cleared && x.n >= 3).at(-1)!;
    const c0 = postAt(c00, d.n);
    const n = d.n, k = starParties(n);
    // The champion party with Repelled and Nothing stolen, missing Under par.
    const c: CompanyState = { ...c0, stars: { d: { [String(n)]: { p: { [String(k)]: ['repelled', 'clean'] } } } } as StarBook };
    log('A10 block', { n, k, block: starReplayBlock(c, n, k) });
    if (starReplayBlock(c, n, k)) return;
    const star = startStarReplay(c, n, k).raid!;
    const normal = startRaid(c, n).raid!;
    log('A10', { star: { raidNo: star.raidNo, champion: star.info.champion, pot: star.pot, heroes: star.heroes.length, gear: star.heroes.reduce((t, h) => t + h.gear.length, 0), hp: star.heroes.reduce((t, h) => t + h.maxHp, 0) },
      normalReplay: { raidNo: normal.raidNo, champion: normal.info.champion, pot: normal.pot, heroes: normal.heroes.length, gear: normal.heroes.reduce((t, h) => t + h.gear.length, 0), hp: normal.heroes.reduce((t, h) => t + h.maxHp, 0) } });
    // Repeat: play star replays to the end, keep what was earned; count wins that pay a champion pot.
    let x = c; const runs: unknown[] = [];
    for (let g = 0; g < 6 && !starReplayBlock(x, n, k); g++) {
      const s0 = x.souls, g0 = x.gold, i0 = x.inventory.length;
      x = playOut(startStarReplay(x, n, k));
      const o = x.lastOutcome!;
      runs.push({ won: o.won, gold: x.gold - g0, souls: x.souls - s0, items: x.inventory.length - i0, stars: o.stars?.earned, partyStars: o.stars?.partyAfter });
      x = { ...x, lastOutcome: null };
    }
    log('A10 runs', runs);
  });
  it('A11 star replay of an ordinary party: same stars cannot be re-earned (book merges), chests never re-open', () => {
    const c00 = { ...load('20h.json'), raid: null, lastOutcome: null } as CompanyState;
    const d = c00.dungeons.filter(x => x.cleared && x.n >= 4).at(-1);
    if (!d) { log('A11', 'no cleared D4+'); return; }
    const n = d.n;
    const c0 = postAt(c00, n);
    let x = c0; const seen: unknown[] = [];
    for (let g = 0; g < 4; g++) {
      if (starReplayBlock(x, n, 1)) { seen.push({ block: starReplayBlock(x, n, 1) }); break; }
      x = playOut(startStarReplay(x, n, 1));
      seen.push({ total: dungeonStars(x, n), fresh: x.lastOutcome?.stars?.fresh, chests: chestsReady(x, n) });
      x = { ...x, lastOutcome: null };
    }
    log('A11', seen);
  });
  it('A12 Leave on a star replay scores nothing; finishRaid on an abandoned replay leaves the book unchanged', () => {
    const c00 = { ...load('20h.json'), raid: null, lastOutcome: null } as CompanyState;
    const d = c00.dungeons.filter(x => x.cleared && x.n >= 3).at(-1)!;
    const c0 = postAt(c00, d.n);
    if (starReplayBlock(c0, d.n, 1)) { log('A12', starReplayBlock(c0, d.n, 1)); return; }
    const left = finishRaid(startStarReplay(c0, d.n, 1), false, true);
    log('A12', { stars: left.lastOutcome?.stars ?? null, total: [dungeonStars(c0, d.n), dungeonStars(left, d.n)], petty: left.lastOutcome?.pettyCash ?? null });
  });
});

describe.skipIf(!ON)('vera22 Package A: star replay farm', () => {
  it('A13 Heart-only crew misses Under par on purpose: the champion star replay repeats; pay vs an ordinary replay', () => {
    const c00 = { ...load('20h.json'), raid: null, lastOutcome: null } as CompanyState;
    const n = c00.dungeons.filter(x => x.cleared && x.n >= 3).at(-1)!.n, k = starParties(n);
    const posted = postAt(c00, n);
    // Everyone into the Heart (mini and mid left empty): the party reaches the Heart, so par is always missed.
    const heartOnly: CompanyState = { ...posted, dungeons: posted.dungeons.map(d => (d.n === n ? { ...d, bosses: { mini: [], mid: [], final: [...d.bosses.final, ...d.bosses.mini, ...d.bosses.mid].slice(0, 99) } } : d)) };
    const pay = (c: CompanyState, start: (x: CompanyState) => CompanyState, runs: number) => {
      let x = c; const out: { won: boolean; gold: number; souls: number; stars?: string[] }[] = [];
      for (let g = 0; g < runs; g++) {
        let s: CompanyState; try { s = start(x); } catch (e) { out.push({ won: false, gold: 0, souls: 0, stars: [String((e as Error).message)] }); break; }
        const g0 = x.gold, s0 = x.souls;
        x = playOut(s);
        out.push({ won: !!x.lastOutcome?.won, gold: x.gold - g0, souls: x.souls - s0, stars: x.lastOutcome?.stars?.earned });
        x = { ...x, lastOutcome: null, counters: { ...x.counters } };
      }
      return out;
    };
    const book = (c: CompanyState): CompanyState => ({ ...c, stars: { d: { [String(n)]: { p: { [String(k)]: ['repelled', 'clean'] } } } } as StarBook });
    // The frontier for comparison: the original 20 h company's next raid at its frontier dungeon.
    const front = c00.dungeons.find(d => !d.cleared)!.n;
    const fr = pay(c00, x => startRaid(x, front), 5);
    log('A13 frontier', { front, wins: fr.filter(r => r.won).length, gold: fr.reduce((t, r) => t + r.gold, 0), souls: fr.reduce((t, r) => t + r.souls, 0) });
    for (const [label, c] of [['posted', posted], ['heartOnly', heartOnly], ['heartOnly+2stars', book(heartOnly)]] as const) {
      const star = pay(c, x => startStarReplay(x, n, k), 8);
      const normal = pay(c, x => startRaid(x, n), 5);
      const sum = (l: { gold: number; souls: number; won: boolean }[]) => ({ wins: l.filter(r => r.won).length, gold: l.reduce((t, r) => t + r.gold, 0), souls: l.reduce((t, r) => t + r.souls, 0) });
      log(`A13 ${label}`, { n, k, star: { ...sum(star), runs: star.length, stars: star.map(r => r.stars) }, normal: { ...sum(normal), runs: normal.length } });
    }
  });
});

describe.skipIf(!ON)('vera22 Package A: chest order', () => {
  it('A14 star chest contents follow the shared chestsOpened counter: opening a review crate first rerolls the chest', () => {
    const c0 = { ...load('20h.json'), raid: null, lastOutcome: null } as CompanyState;
    const n = 12, page: Record<string, ['repelled', 'clean', 'par']> = {};
    for (let k = 1; k <= starParties(n); k++) page[String(k)] = ['repelled', 'clean', 'par'];
    const c: CompanyState = { ...c0, stars: { d: { [String(n)]: { p: page } } } as StarBook };
    const direct = claimStarChest(c, n).items.map(i => `${i.defId}/${i.rarity}`);
    const afterReview = claimStarChest(acceptReview(c, n, 'desk').company, n).items.map(i => `${i.defId}/${i.rarity}`);
    const reloadSame = claimStarChest(decodeSave(encodeSave(c)), n).items.map(i => `${i.defId}/${i.rarity}`);
    log('A14', { direct, afterReview, reloadSame, rerolledByOrder: JSON.stringify(direct) !== JSON.stringify(afterReview), reloadStable: JSON.stringify(direct) === JSON.stringify(reloadSame) });
  });
});
