// @ts-ignore -- Node built-in
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { CompanyState } from '../../src/v04/engine/company';
import { decodeSave, encodeSave } from '../../src/v04/engine/save';
import { exportCode, readCode } from '../../src/v04/engine/saveTransfer';
import { raidMinutes, simulatePacing } from '../../src/v04/engine/simulate';
import { abandonRaid, chooseBuild, chooseMemo, choosePath, dismissOutcome, isSkillOffer, pickOffer, recommendedStance, resolveRaidBattle, rollDie, startRaid } from '../../src/v04/engine/raid';
import { addTrap, claimIncome, dungeonOf, newDungeon, pendingIncome, postOf, tileUpgradeCost, upgradeTile } from '../../src/v04/engine/dungeon';
import { addXp, equip, grantItem } from '../../src/v04/engine/actions';
import { autoStaff, withStaffBanking } from '../../src/v04/engine/staffing';
import { applyOp, type RemodelOp } from '../../src/v04/engine/remodel';
import { COMPONENTS, exportLayout, trapRows } from '../../src/v04/engine/franchise';
import { createRng } from '../../src/engine/rng';
import { newCompany } from '../../src/v04/engine/company';
import { grantManagerGear } from '../../src/v04/engine/treasury';
import { awaySummary } from '../../src/v04/engine/away';
import { emptyShiftStore, hideShift, openShift, type ShiftStore } from '../../src/v04/ui/polish/shift';
import { sinceYouLeft } from '../../src/v04/ui/polish/headlines';
import { badNumbers, invariants } from './rex-helpers';
import { defendState, runDefend, runFix } from '../../src/v04/ui/defend';

/**
 * docs/audits/2026-12-25-v1-readiness-qa.md (Rex and Vera, v1.0 readiness, v0.10.6). Report-only probes over what
 * changed since the 2026-12-24 audits; each prints the numbers the report quotes. Skipped in the normal suite:
 *   V1_PROBES=1 npx vitest run tests/audit-probes/v1-readiness.test.ts --reporter=verbose --silent=false
 * Assertions only pin a defence that holds (or a hole that exists, where the report says so).
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.V1_PROBES;
const H = 3_600_000;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const DIR = 'tests/fixtures/saves';
const golden = (): [string, string][] => (readdirSync(DIR) as string[]).filter(f => f.endsWith('.json')).map(f => [f, readFileSync(`${DIR}/${f}`, 'utf8') as string]);

/** Play one raid to the end with the first sensible option everywhere. */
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
  if (c.raid) throw new Error('raid did not finish');
  return c;
}

let mid: CompanyState; // pace-a after 12 h (frontier D8)
beforeAll(() => { if (ON) mid = simulatePacing('pace-a', 12).company; }, 600_000);

describe.skipIf(!ON)('v1 readiness probes: save codes (C2)', () => {
  it('SC1 save-code fuzz: truncations, byte flips, field swaps and wrappers never throw, hang, or load a broken company', () => {
    const WEIRD: unknown[] = [null, -1, 1e308, 0.5, '12', '', true, [], {}, { __proto__: { gold: 1 } }, 2 ** 53 + 1, '<img src=x onerror=alert(1)>'];
    let cases = 0, ok = 0, refused = 0, slowest = 0, broken = 0;
    const reasons = new Map<string, number>();
    for (const [file, text] of golden()) {
      const rng = createRng('v1-sc1', file);
      const code = exportCode(decodeSave(text), { at: Date.UTC(2026, 11, 25), playMs: 3_600_000 });
      for (let k = 0; k < 120; k++) {
        let mutated: string;
        const roll = rng.nextFloat();
        if (roll < 0.25) mutated = code.slice(0, Math.floor(rng.nextFloat() * code.length)); // cut short (a chat app's limit)
        else if (roll < 0.45) { const i = Math.floor(rng.nextFloat() * code.length); mutated = code.slice(0, i) + String.fromCharCode(32 + Math.floor(rng.nextFloat() * 90)) + code.slice(i + 1); }
        else if (roll < 0.55) mutated = `Here is my save!\n> ${code}\nSent from my phone`;
        else if (roll < 0.6) mutated = code.replace(/"version":2/, `"version":${['3', '2.5', '"3"', '-1', '1', 'null', '1e309'][Math.floor(rng.nextFloat() * 7)]}`);
        else {
          const env = JSON.parse(code);
          const keys = Object.keys(env.company);
          const key = keys[Math.floor(rng.nextFloat() * keys.length)]!;
          env.company[key] = WEIRD[Math.floor(rng.nextFloat() * WEIRD.length)];
          mutated = JSON.stringify(env);
        }
        cases++;
        const t0 = performance.now();
        let r: ReturnType<typeof readCode>;
        try { r = readCode(mutated); } catch (e) { broken++; log('THREW', { file, k, msg: (e as Error).message }); continue; }
        slowest = Math.max(slowest, performance.now() - t0);
        if (!r.ok) { refused++; reasons.set(r.reason, (reasons.get(r.reason) ?? 0) + 1); continue; }
        ok++;
        const bad = invariants(r.company);
        let back: CompanyState | null = null;
        try { back = decodeSave(encodeSave(r.company)); } catch { /* counted below */ }
        if (bad.length || !back || JSON.stringify(back) !== JSON.stringify(decodeSave(encodeSave(back)))) { broken++; log('BROKEN', { file, k, bad: bad.slice(0, 3) }); }
      }
    }
    log('SC1 save codes', { cases, loaded: ok, refused, reasons: Object.fromEntries(reasons), brokenOrThrew: broken, slowestMs: Math.round(slowest) });
    expect(broken).toBe(0);
  });

  it('SC2 huge codes: time to read a code by crew, inventory and string size (Check code runs on the main thread)', () => {
    const base = decodeSave(readFileSync(`${DIR}/20h.json`, 'utf8'));
    const rows: unknown[] = [];
    for (const scale of [1, 10, 50]) {
      const monsters = Array.from({ length: scale }, (_, k) => base.monsters.map(m => ({ ...m, uid: `${m.uid}x${k}` }))).flat();
      const inventory = Array.from({ length: scale }, (_, k) => base.inventory.map(i => ({ ...i, uid: `${i.uid}x${k}` }))).flat();
      const code = exportCode({ ...base, monsters, inventory }, { at: 0 });
      const t0 = performance.now(); const r = readCode(code); const ms = performance.now() - t0;
      rows.push({ monsters: monsters.length, items: inventory.length, kb: Math.round(code.length / 1024), ms: Math.round(ms), ok: r.ok, keptItems: r.ok ? r.company.inventory.length : null, keptMonsters: r.ok ? r.company.monsters.length : null });
    }
    // One monster with a 1 MB name (React renders it as text; the question is size and layout, not script).
    const longName = { ...base, monsters: base.monsters.map((m, i) => (i === 0 ? { ...m, name: 'A'.repeat(1_000_000) } : m)) };
    const t0 = performance.now(); const r = readCode(exportCode(longName, { at: 0 })); const ms = performance.now() - t0;
    rows.push({ longNameKB: 977, ms: Math.round(ms), ok: r.ok, nameKept: r.ok ? r.company.monsters[0]!.name?.length : null });
    log('SC2 huge codes', rows);
  });

  it('SC3 the version guard and old saves', () => {
    const c = decodeSave(readFileSync(`${DIR}/8h.json`, 'utf8'));
    const code = exportCode(c, { at: 0 });
    const row = (v: string) => { const r = readCode(code.replace('"version":2', `"version":${v}`)); return r.ok ? 'ok' : r.reason; };
    const out = Object.fromEntries(['3', '2.5', '"3"', '-1', '0', '1', 'null', '2'].map(v => [v, row(v)]));
    log('SC3 version field → result', out);
    expect(out['3']).toBe('newer');
    expect(out['2']).toBe('ok');
  });
  it('SC5 what mail and chat apps do to a long code: hard line wraps, smart quotes, a BOM', () => {
    const code = exportCode(decodeSave(readFileSync(`${DIR}/3h.json`, 'utf8')), { at: 0 });
    const wrap = (n: number, eol: string) => code.replace(new RegExp(`(.{${n}})`, 'g'), `$1${eol}`);
    const rows = {
      wrap76crlf: readCode(wrap(76, '\r\n')).ok, wrap76lf: readCode(wrap(76, '\n')).ok, wrap998: readCode(wrap(998, '\r\n')).ok,
      quoted: readCode(code.replace(/(.{76})/g, '$1\n> ')).ok,
      smartQuotes: readCode(code.replace(/"/g, (_, i) => (i % 2 ? '\u201d' : '\u201c'))).ok,
      bom: readCode(`\ufeff${code}`).ok, nbsp: readCode(code.replace(/ /g, '\u00a0')).ok,
    };
    log('SC5 code survives', rows);
  });

  it('SC4 a save code is a checkpoint: export, lose a raid, import, and the same raid replays die for die', () => {
    const c0 = decodeSave(readFileSync(`${DIR}/8h.json`, 'utf8'));
    const base = c0.lastOutcome ? dismissOutcome(c0) : c0;
    const n = base.dungeons.filter(d => !d.cleared).at(-1)?.n ?? base.dungeons.at(-1)!.n;
    const code = exportCode(base, { at: 0 });
    const dice = (c: CompanyState) => { const x = playOut(startRaid(c, n)); const o = x.lastOutcome!; return `${o.won ? 'won' : 'lost'} gold=${o.gold} stolen=${o.stolenGold} log=${x.counters.raids}`; };
    const first = dice(base);
    const r = readCode(code);
    const again = r.ok ? dice(r.company) : 'refused';
    log('SC4 dice of the next raid, before export and after re-import', { first, again, identical: first === again });
  });
});

describe.skipIf(!ON)('v1 readiness probes: the Defend button', () => {
  it('DF on the golden saves and about 1,800 mutated ones: Defend never offers "Defend" that then fails, and never throws', () => {
    const WEIRD: unknown[] = [null, -1, 0, 1e308, '', [], {}];
    let cases = 0, threw = 0, deadDefend = 0, modes = new Map<string, number>();
    const examples: unknown[] = [];
    for (const [file, text] of golden()) {
      const rng = createRng('v1-df', file);
      for (let k = 0; k < 100; k++) {
        const env = JSON.parse(text);
        if (k > 0) {
          const d = env.company.dungeons[Math.floor(rng.nextFloat() * env.company.dungeons.length)];
          const keys = Object.keys(d); const key = keys[Math.floor(rng.nextFloat() * keys.length)]!;
          if (key !== 'n' && key !== 'tiles') d[key] = WEIRD[Math.floor(rng.nextFloat() * WEIRD.length)];
        }
        let c: CompanyState;
        try { c = decodeSave(JSON.stringify(env)); } catch { continue; }
        cases++;
        try {
          const st = defendState(c, { awayPending: k % 3 === 0 });
          modes.set(st.mode, (modes.get(st.mode) ?? 0) + 1);
          if (st.mode === 'start' || st.mode === 'collect') {
            try { runDefend(c, st, Date.now()); } catch (e) { deadDefend++; if (examples.length < 5) examples.push({ file, k, mode: st.mode, msg: (e as Error).message }); }
          }
          if (st.mode === 'blocked' && st.fix && st.fix.kind !== 'hire') {
            const fixed = runFix(c, st.fix, Date.now());
            const after = defendState(fixed);
            if (after.mode === 'blocked' && examples.length < 8) examples.push({ file, k, fix: st.fix.label, stillBlocked: after.status });
          }
        } catch (e) { threw++; if (examples.length < 8) examples.push({ file, k, threw: (e as Error).message }); }
      }
    }
    log('DF Defend states', { cases, modes: Object.fromEntries(modes), threw, defendThatFails: deadDefend, examples });
    expect(threw).toBe(0);
  });
});

describe.skipIf(!ON)('v1 readiness probes: economy rules since v0.10', () => {
  it('MC milestone crate and the door toll: a Leave-after-the-first-fight loop vs playing the raids (D2 probation, D8 frontier)', () => {
    const WORTH: Record<string, number> = { common: 1, uncommon: 1.5, rare: 2.2, epic: 3.2, legendary: 4.6, mythic: 6.6, absurd: 9.5 };
    const worthOf = (c: CompanyState) => c.inventory.reduce((t, i) => t + WORTH[i.rarity]!, 0);
    /** `leave`: Leave as soon as the crew has fought once (the exit-toll rule makes it count for the crate). */
    const loop = (c0: CompanyState, n: number, raids: number, leave: boolean) => {
      // Worn items only, and no banked gold: what a farmer would do first.
      const worn = new Set(c0.monsters.flatMap(m => Object.values(m.gear)));
      let c: CompanyState = { ...c0, gold: 0, inventory: c0.inventory.filter(i => worn.has(i.uid)), raid: null, lastOutcome: null };
      const w0 = worthOf(c), g0 = c.gold;
      let crates = 0, stolen = 0, wins = 0;
      const shape = { rolls: 0, battles: 0, actions: 0, choices: 0 };
      for (let k = 0; k < raids; k++) {
        c = startRaid(c.lastOutcome ? dismissOutcome(c) : c, n);
        for (let guard = 0; guard < 600 && c.raid && !(leave && (c.raid.fought.length || c.raid.gatesDone)); guard++) {
          const r = c.raid;
          if (r.stage === 'roll') { c = rollDie(c); shape.rolls++; } else if (r.stage === 'battle') { shape.battles++; shape.actions += r.battle?.actions ?? 0; c = resolveRaidBattle(c); }
          else if (r.stage === 'pick') { c = pickOffer(c, r.offer![0]!); shape.choices++; } else if (r.stage === 'build') { c = chooseBuild(c, 0); shape.choices++; } else if (r.stage === 'memo') { c = chooseMemo(c, 0); shape.choices++; } else { c = choosePath(c, r.fork!.options[0]!); shape.choices += 0.5; }
        }
        if (c.raid) { c = abandonRaid(c); shape.choices++; }
        const o = c.lastOutcome!;
        if (o.milestoneCrate) crates++;
        if (o.stolenItem) stolen++;
        if (o.won) wins++;
        if (dungeonOf(c, n).cleared) break;
      }
      const minutes = raidMinutes(shape, 1) + raids * 4 / 60;
      return { raids, wins, minutes: +minutes.toFixed(1), crates, stolenItems: stolen, itemWorthPerMin: +((worthOf(c) - w0) / minutes).toFixed(2), goldPerMin: Math.round((c.gold - g0) / minutes) };
    };
    const early = simulatePacing('pace-a', 1).company;
    const n2 = early.dungeons.find(d => d.n === 2 && !d.cleared) ? 2 : null;
    const nf = mid.dungeons.at(-1)!.n;
    log('MC D2 (no item theft on D1-2)', n2 ? { leave: loop(early, 2, 32, true), play: loop(early, 2, 8, false) } : 'D2 not open at 1 h');
    log(`MC D${nf} frontier`, { leave: loop(mid, nf, 32, true), play: loop(mid, nf, 8, false) });
  });

  it('BB board banking holds through the UI path (withStaffBanking): upgrade before or after Collect', () => {
    const n = 6; const d = dungeonOf(mid, n); const now = d.lastClaim + 12 * H; const rich = { ...mid, gold: 5_000_000 };
    const cheapest = (c: CompanyState) => dungeonOf(c, n).tiles.map((t, j) => ({ t, j })).filter(x => x.t.kind === 'trap' || x.t.kind === 'minion_room').sort((a, b) => tileUpgradeCost(c, n, a.j) - tileUpgradeCost(c, n, b.j))[0]!.j;
    const run = (first: 'claim' | 'upgrade', k: number) => {
      let c = rich;
      if (first === 'claim') c = withStaffBanking(c, x => claimIncome(x, n, now, addXp), now);
      for (let i = 0; i < k; i++) c = withStaffBanking(c, x => upgradeTile(x, n, cheapest(x)), now);
      if (first === 'upgrade') c = withStaffBanking(c, x => claimIncome(x, n, now, addXp), now);
      return c.gold;
    };
    const rows = [5, 20, 50].map(k => ({ upgrades: k, before: run('upgrade', k), after: run('claim', k), extra: run('upgrade', k) - run('claim', k) }));
    log('BB upgrade-then-Collect minus Collect-then-upgrade (UI path)', rows);
    for (const r of rows) expect(Math.abs(r.extra)).toBeLessThanOrEqual(1);
  });

  it('TH theft: an unworn item is taken on a Leave; since V1-06 (20261225-claude-v1-perfqa-001) so is the same item parked on a benched monster', () => {
    const n = mid.dungeons.at(-1)!.n;
    let c = autoStaff({ ...mid, gold: 0 }, n); // v0.10.9: the 12 h company can end on a dungeon it has not staffed yet
    c = grantItem(c, 'mop_of_malice', 'mythic', 30);
    const mythic = c.inventory.at(-1)!;
    const leave = (x: CompanyState) => { let y = startRaid(x.lastOutcome ? dismissOutcome(x) : x, n); y = rollDie(y); while (y.raid && y.raid.stage !== 'roll') { const r = y.raid; y = r.stage === 'battle' ? resolveRaidBattle(y) : r.stage === 'pick' ? pickOffer(y, r.offer![0]!) : r.stage === 'build' ? chooseBuild(y, 0) : r.stage === 'memo' ? chooseMemo(y, 0) : choosePath(y, r.fork!.options[0]!); } return y.raid ? abandonRaid(y).lastOutcome! : null; };
    const loose = leave(c);
    // Park it on a monster in the break room (one is added if every monster is posted), then on a posted one.
    const bench = { ...c, monsters: [...c.monsters, { ...c.monsters[0]!, uid: 'm:th-bench', gear: {} }] };
    const posted = c.monsters.find(m => postOf(c, m.uid))!.uid;
    const benched = leave(equip(bench, 'm:th-bench', mythic.uid));
    const atPost = leave(equip(c, posted, mythic.uid));
    log('TH Leave theft', { loose: loose?.stolenItem?.rarity ?? null, parkedOnABenchedMonster: benched?.stolenItem?.rarity ?? null, wornAtAPost: atPost?.stolenItem?.rarity ?? null });
  });

  it('RS recommended stance: cost per call on late fights, and it never reads the fight\'s own seed', () => {
    const rows: unknown[] = [];
    for (const [label, c0] of [['12h D8', mid], ['20h golden', decodeSave(readFileSync(`${DIR}/20h.json`, 'utf8'))]] as const) {
      const front = c0.dungeons.filter(d => !d.cleared).at(-1)?.n ?? c0.dungeons.at(-1)!.n;
      let c = startRaid(autoStaff(c0.lastOutcome ? dismissOutcome(c0) : c0, front), front);
      let calls = 0, ms = 0, worst = 0;
      for (let guard = 0; guard < 600 && c.raid; guard++) {
        const r = c.raid;
        if (r.stage === 'battle') { const t0 = performance.now(); recommendedStance(c); const dt = performance.now() - t0; calls++; ms += dt; worst = Math.max(worst, dt); c = resolveRaidBattle(c); }
        else if (r.stage === 'roll') c = rollDie(c); else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!); else if (r.stage === 'build') c = chooseBuild(c, 0); else if (r.stage === 'memo') c = chooseMemo(c, 0); else c = choosePath(c, r.fork!.options[0]!);
      }
      rows.push({ label, fights: calls, meanMs: calls ? +(ms / calls).toFixed(1) : null, worstMs: Math.round(worst) });
    }
    log('RS recommendedStance cost (node, one core; a phone at 4x CPU is ~4-8x slower)', rows);
  });
});

describe.skipIf(!ON)('v1 readiness probes: Remodel and the fire code', () => {
  it('FC random edit sequences never add a trap row past the fire code (fresh and grandfathered boards)', () => {
    const n = 6;
    const start = { ...mid, gold: 50_000_000 };
    let applied = 0, refused = 0, grew = 0;
    const base = trapRows(dungeonOf(start, n)).length;
    for (let k = 0; k < 300; k++) {
      const rng = createRng('v1-fc', String(k));
      let c: CompanyState = start;
      for (let step = 0; step < 30; step++) {
        const size = dungeonOf(c, n).tiles.length, slot = () => 1 + Math.floor(rng.nextFloat() * (size - 1));
        const roll = rng.nextFloat();
        const op: RemodelOp = roll < 0.35 ? { op: 'swap', a: slot(), b: slot() } : roll < 0.65 ? { op: 'buy', id: COMPONENTS[Math.floor(rng.nextFloat() * COMPONENTS.length)]!.id, slot: slot() }
          : roll < 0.85 ? { op: 'remove', slot: slot() } : roll < 0.95 ? { op: 'fit', slot: slot() } : { op: 'apply', code: exportLayout(dungeonOf(start, n)) };
        const before = trapRows(dungeonOf(c, n)).length;
        try {
          c = rng.nextFloat() < 0.15 ? addTrap(c, n, slot(), 'spikes') : applyOp(c, n, op); applied++;
        } catch { refused++; continue; }
        if (trapRows(dungeonOf(c, n)).length > Math.max(before, base)) grew++;
      }
    }
    log('FC 300 sequences x 30 edits on D6', { startRows: base, applied, refused, editsThatAddedARow: grew });
    expect(grew).toBe(0);
  });
});

describe.skipIf(!ON)('v1 readiness probes: overflow guards past D200', () => {
  it('OV raids and supervisor income at D200, D400, D1000 stay finite', () => {
    const rows: unknown[] = [];
    for (const n of [150, 200, 400, 1000]) {
      // Replace the 12 h company's frontier with dungeon n and post the whole crew there (the D1-7 posts are emptied).
      const deep = newDungeon(mid.seed, n, Date.now() - 12 * H);
      let c: CompanyState = { ...mid, raid: null, lastOutcome: null, dungeons: [...mid.dungeons.slice(0, -1).map(d => ({ ...d, rooms: {}, bosses: { mini: [], mid: [], final: [] } })), deep] };
      c = autoStaff(c, n);
      let wins = 0, err: string | null = null;
      try {
        for (let k = 0; k < 5; k++) { c = playOut(startRaid(c.lastOutcome ? dismissOutcome(c) : c, n)); if (c.lastOutcome!.won) wins++; }
        c = decodeSave(encodeSave(c));
        // The same dungeon cleared and supervised for 12 h: Collect stays finite.
        c = { ...c, dungeons: c.dungeons.map(d => (d.n === n ? { ...d, cleared: true, manager: { level: 50 }, lastClaim: Date.now() - 12 * H } : d)) };
        c = claimIncome(c, n, Date.now(), addXp);
      } catch (e) { err = (e as Error).message; }
      const bad = badNumbers(c);
      const heroHp = c.lastOutcome ? null : null; void heroHp;
      rows.push({ n, wins, err, bad: bad.slice(0, 3), gold: c.gold, staffed: dungeonOf(c, n).bosses.final.length });
      expect(bad).toEqual([]);
    }
    log('OV deep dungeons', rows);
  });
});

describe.skipIf(!ON)('v1 readiness probes: deep gear across a reload (V1-12)', () => {
  it('GL gear rolled at Dungeons 45-100, and a raid in progress at Dungeon 55: what a reload keeps', () => {
    const rows: unknown[] = [];
    for (const n of [45, 49, 50, 55, 60, 100]) {
      const c = grantManagerGear(newCompany('v1-gl'), n, 4, 'probe');
      const back = decodeSave(encodeSave(c));
      rows.push({ n, rolled: c.inventory.map(i => i.level).join('/'), afterReload: back.inventory.map(i => i.level).join('/') });
    }
    const base = newCompany('v1-gl-raid');
    const raid = rollDie(startRaid(autoStaff({ ...base, dungeons: [newDungeon(base.seed, 55)] }, 55), 55));
    const back = decodeSave(encodeSave(raid));
    log('GL gear levels', { rows, raidGearBefore: raid.raid!.heroes.flatMap(h => h.gear.map(g => g.level)).join('/'), raidGearAfterReload: back.raid?.heroes.flatMap(h => h.gear.map(g => g.level)).join('/') ?? 'raid dropped' });
  });
});

describe.skipIf(!ON)('v1 readiness probes: shift report and away headlines under clock skew', () => {
  it('SK a clock that jumps a year ahead, then back: does the shift still end and report sensible numbers?', () => {
    const c = decodeSave(readFileSync(`${DIR}/8h.json`, 'utf8'));
    const t = Date.UTC(2026, 11, 25, 12);
    let s: ShiftStore = openShift(emptyShiftStore(), c, t);
    const won = { ...c, counters: { ...c.counters, raidsWon: c.counters.raidsWon + 3 } };
    s = openShift(s, won, t + 365 * 24 * H); // the device clock is a year fast while visible: the shift "ended" (no sign of life for a year)
    const afterFast = s.report;
    s = openShift(s, won, t + 60_000); // corrected: the clock is back to normal
    const more = { ...won, counters: { ...won.counters, raidsWon: won.counters.raidsWon + 2 } };
    s = hideShift(s, t + 120_000);
    s = openShift(s, more, t + 10 * 60_000); // hidden 8 minutes: the shift should end and report
    log('SK shift under skew', { fastReport: afterFast && { won: afterFast.won, minutes: Math.round((afterFast.endedAt - afterFast.startedAt) / 60000) }, afterCorrection: s.report && { won: s.report.won, minutes: Math.round((s.report.endedAt - s.report.startedAt) / 60000) }, currentLastSeenAhead: s.current ? s.current.lastSeen > t + 11 * 60_000 : null });
    // Away headlines with a skewed clock: nothing negative or non-finite on the sheet.
    const sum = awaySummary(c, c.dungeons[0]!.lastClaim - 5 * H);
    const lines = sinceYouLeft(c, sum, '2026-12-25');
    log('SK away sheet with the clock 5 h behind the last Collect', { hours: sum.hours, awayHours: sum.awayHours, meaningful: sum.meaningful, lines: lines.map(l => l.text) });
    expect(sum.hours).toBeGreaterThanOrEqual(0);
  });
});

describe.skipIf(!ON)('v1 readiness probes: supervisor pay rate set at Collect (talents and rank)', () => {
  it('PR offline cap: promote before Collect pays the new rank\'s cap for the whole absence', () => {
    const n = 6; const d = dungeonOf(mid, n); const now = d.lastClaim + 48 * H;
    const capped = pendingIncome(mid, d, now);
    const promoted = pendingIncome({ ...mid, rank: mid.rank + 1 }, d, now);
    log('PR pending at the cap, rank r vs r+1 (same absence)', { rank: mid.rank, hoursNow: capped.hours, hoursAfterPromotion: promoted.hours, goldNow: Math.round(capped.gold), goldAfterPromotion: Math.round(promoted.gold) });
  });
});
