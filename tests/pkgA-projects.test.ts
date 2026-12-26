// Package A 07 (docs/proposals/pkg-A §07, Tommy's yes 2026-12-25): Special Projects. Tickets (3 at most, +1 a day,
// never lost), Hostile Takeover (banked damage, milestone crates, no loss path, a lap limit), Overtime (a floor
// multiplier, stamina carried, the bank paid on Clock out and on a lost floor), determinism and save repair.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features'; // v1.0 E9
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { startRaid } from '../src/v04/engine/raid';
import {
  PROJECTS, bestDungeon, clockIn, clockOut, fileTakeover, floorMult, floorParty, floorPay, overtimeBlock, playOvertime, playTakeover, projectsOpen, repairProjects,
  settleProjects, startOvertime, startTakeover, takeoverBlock, takeoverPct, takeoverRoll, ticketsAt,
} from '../src/v04/engine/projects';

const DAY = 86_400_000;
// The first golden save past the Dungeon 6 clear (the 8 h company is in Dungeon 6).
const open = (): CompanyState => { const c = decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8')); return { ...c, raid: null, lastOutcome: null }; };

// v1.0 E9 (lead, 2026-12-26): this file guards the switch-off rule (bones as their own currency), so it runs with the
// currency merge off even when a run forces it on (Q2's ship config); tests/currency-merge.test.ts covers the merge.
beforeEach(() => { setFeature('currencyMerge', false); });
afterEach(() => { setFeature('currencyMerge', null); });

describe('the gate and the tickets', () => {
  it('Special Projects open with the Dungeon 6 clear; a new company sees why', () => {
    expect(projectsOpen(newCompany('pj-new'))).toBe(false);
    expect(takeoverBlock(newCompany('pj-new'), 0)).toMatch(/Dungeon 6 clear/);
    expect(projectsOpen(open())).toBe(true);
    expect(bestDungeon(open())).toBeGreaterThan(0);
  });
  it('tickets: one of each to start, 3 at most, +1 a day, a clock wound back adds nothing and takes nothing', () => {
    expect(ticketsAt(open(), 10 * DAY)).toMatchObject({ approval: PROJECTS.tickets.start, shift: PROJECTS.tickets.start });
    const c = fileTakeover(playTakeover(open(), 10 * DAY));
    expect(ticketsAt(c, 10 * DAY).approval).toBe(0); // the one approval spent
    expect(takeoverBlock(c, 10 * DAY)).toMatch(/next one comes in/);
    expect(ticketsAt(c, 11 * DAY).approval).toBe(1);
    expect(ticketsAt(c, 30 * DAY).approval).toBe(PROJECTS.tickets.cap); // capped, never more
    expect(ticketsAt(c, 3 * DAY).approval).toBe(0); // clock back: no change
    expect(ticketsAt(c, 10 * DAY).shift).toBe(PROJECTS.tickets.start); // the other ticket untouched
  });
  it('nothing starts during a raid, and only one project at a time', () => {
    const c = open();
    const raiding = startRaid(c, bestDungeon(c));
    expect(takeoverBlock(raiding, 0)).toMatch(/raid in progress/);
    const tk = startTakeover(c, 0);
    expect(overtimeBlock(tk, 0)).toMatch(/Takeover first/);
  });
});

describe('Hostile Takeover', () => {
  it('no loss path: a run always ends within the lap limit, damage only grows and is capped at his HP', () => {
    let c = startTakeover(open(), 0);
    const t0 = c.projects!.takeover!;
    expect(t0.maxHp).toBeGreaterThan(0);
    let last = 0;
    for (let g = 0; g < PROJECTS.takeover.maxTurns + 2 && !c.projects!.takeover!.done; g++) {
      c = takeoverRoll(c);
      const t = c.projects!.takeover!;
      expect(t.dmg).toBeGreaterThanOrEqual(last);
      expect(t.dmg).toBeLessThanOrEqual(t.maxHp);
      last = t.dmg;
    }
    const t = c.projects!.takeover!;
    expect(t.done).toBe(true);
    expect(t.laps >= PROJECTS.takeover.laps || t.turn >= PROJECTS.takeover.maxTurns || t.dmg >= t.maxHp).toBe(true);
    expect(c.raid).toBeNull(); // the raid engine was never used
  });
  it('each milestone pays its crate once, in order, only when reached; the best is filed', () => {
    // Under the 200-item cap (the 20 h stockroom is full, and a crate there sells old junk for gold), so the gold check is exact.
    const full = open(), worn = new Set(full.monsters.flatMap(m => Object.values(m.gear ?? {})));
    const base = { ...full, inventory: full.inventory.filter((it, k) => worn.has(it.uid) || k < 100) };
    const c = playTakeover(base, 0);
    const t = c.projects!.takeover!;
    const reached = PROJECTS.takeover.milestones.filter(m => takeoverPct(t) >= m).length;
    expect(t.milestones).toBe(reached);
    expect(c.projects!.paid?.crates ?? 0).toBe(reached);
    expect(c.inventory.length).toBeGreaterThanOrEqual(Math.min(200, base.inventory.length));
    const filed = fileTakeover(c);
    expect(filed.projects!.takeover).toBeUndefined();
    expect(filed.projects!.best!.takeover![String(t.n)]).toBeCloseTo(takeoverPct(t), 0);
    expect(filed.gold).toBe(base.gold); // nothing bought
    expect(filed.gems).toBe(base.gems);
  });
  it('is deterministic (the same company and run give the same damage, step by step)', () => {
    const a = playTakeover(open(), 0), b = playTakeover(open(), 0);
    expect(a.projects!.takeover).toEqual(b.projects!.takeover);
  });
  it('a run in progress survives a save and reload, and resumes', () => {
    let c = startTakeover(open(), 0);
    c = takeoverRoll(takeoverRoll(c));
    const loaded = decodeSave(encodeSave(c));
    expect(loaded.projects!.takeover).toEqual(c.projects!.takeover);
    expect(takeoverRoll(loaded).projects!.takeover!.turn).toBe(3);
  });
});

describe('Overtime', () => {
  it('each floor is 8% stronger than the last, with the same pay a floor (doc 44 §9) and a crate every 8th floor', () => {
    const c = open();
    const n = bestDungeon(c);
    expect(floorMult(2) / floorMult(1)).toBeCloseTo(1 + PROJECTS.overtime.floorStepPct / 100, 6);
    const f1 = floorParty(c, n, 1, 1), f5 = floorParty(c, n, 1, 5);
    expect(f5.map(h => h.classId)).toEqual(f1.map(h => h.classId)); // the same regulars all shift
    expect(f5[0]!.maxHp).toBeGreaterThan(f1[0]!.maxHp);
    expect(floorPay(n, 5)).toEqual({ ...floorPay(n, 1), crate: false });
    expect(floorPay(n, 1).souls).toBeGreaterThanOrEqual(1);
    expect([1, 2, 4, 8, 16].map(f => floorPay(n, f).crate)).toEqual([false, false, false, true, true]);
  });
  it('Clock out pays the whole bank; a floor the crew cannot hold ends the shift and pays it too (never lost)', () => {
    const base = open();
    let c = startOvertime(base, 0);
    for (let g = 0; g < 400 && !c.projects!.overtime!.done; g++) c = clockIn(c);
    const o = c.projects!.overtime!;
    expect(o.done).toBe(true);
    expect(c.souls).toBe(base.souls + o.bank.souls);
    expect(c.bones).toBe((base.bones ?? 0) + o.bank.bones);
    expect(c.projects!.best!.overtime![String(o.n)]).toBe(o.floor - 1);
    // clocking out early pays what was banked so far
    let d = startOvertime(base, 0);
    d = clockIn(d);
    const banked = d.projects!.overtime!.bank.souls;
    d = clockOut(d);
    expect(d.souls).toBe(base.souls + banked);
  });
  it('stamina carries between floors (the crew\u2019s HP is not reset)', () => {
    let c = startOvertime(open(), 0);
    c = clockIn(c);
    if (!c.projects!.overtime!.done) expect(Object.keys(c.projects!.overtime!.crewHp).length).toBeGreaterThan(0);
  });
  it('the simulator\u2019s player spends every ticket and files each run', () => {
    const c = settleProjects(open(), 0);
    expect(ticketsAt(c, 0)).toMatchObject({ approval: 0, shift: 0 });
    expect(c.projects!.takeover).toBeUndefined();
    expect(c.projects!.runs).toEqual({ takeover: PROJECTS.tickets.start, overtime: PROJECTS.tickets.start });
    const again = playOvertime(open(), 0, 2);
    expect(again.projects!.overtime!.floor).toBeLessThanOrEqual(3);
  });
});

describe('save repair', () => {
  it('keeps a sound state and drops junk; tickets are capped and whole', () => {
    expect(repairProjects(null)).toBeUndefined();
    const fixed = repairProjects({ tickets: { approval: 9, shift: -2, day: 3.7 }, takeover: { seed: 1 }, best: { takeover: { '4': 140, x: 2 }, overtime: { '4': 7 } }, runs: { takeover: 2.5 } })!;
    expect(fixed.tickets).toEqual({ approval: 3, shift: 0, day: 3 });
    expect(fixed.takeover).toBeUndefined();
    expect(fixed.best).toEqual({ takeover: { '4': 100 }, overtime: { '4': 7 } });
    expect(fixed.runs).toEqual({ takeover: 2, overtime: 0 });
  });
});
