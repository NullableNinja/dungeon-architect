// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { PROJECTS, clockIn, clockOut, floorPay, startOvertime } from '../src/v04/engine/projects';

/**
 * v0.22 QA, Vera's half (docs/audits/2026-12-25-v022-qa-vera.md). This file: VQ-25 (High, change
 * 20261225-claude-qa-vera-006): Overtime's Clock out paid the whole bank (souls, bones, crates) every time it ran, so a
 * double tap in one React batch, or a stale tap after a lost floor (which clocks out by itself), paid it twice.
 */
const open = (): CompanyState => { const c = decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8')); return { ...c, raid: null, lastOutcome: null }; };
const wallet = (c: CompanyState) => ({ souls: c.souls, bones: c.bones ?? 0, chests: c.chestsOpened ?? 0, inv: c.inventory.length });

describe('VQ-25: Overtime pays its bank once', () => {
  it('a second Clock out on a finished shift pays nothing', () => {
    let c = startOvertime(open(), 0);
    // Play up to 8 floors but stop before a floor the crew would lose: a lost floor clocks out (and pays) by itself, so
    // the Clock out below would already be the second one. (Under economy v2 the 20 h crew loses within 8 floors.)
    for (let k = 0; k < 8; k++) { const next = clockIn(c); if (next.projects!.overtime!.done) break; c = next; }
    const o = c.projects!.overtime!;
    expect(o.done).toBeUndefined();
    expect(o.bank.souls).toBeGreaterThan(0);
    const once = clockOut(c);
    expect(once.souls - c.souls).toBe(o.bank.souls);
    expect(wallet(clockOut(once))).toEqual(wallet(once));
    expect(clockOut(clockOut(once)).projects!.paid).toEqual(once.projects!.paid);
  });
  it('a lost floor clocks out once; a stale Clock out afterwards pays nothing', () => {
    let c = startOvertime(open(), 0);
    for (let k = 0; k < PROJECTS.overtime.maxFloors + 2 && !c.projects!.overtime!.done; k++) c = clockIn(c);
    const o = c.projects!.overtime!;
    expect(o.done).toBe(true);
    expect(wallet(clockOut(c))).toEqual(wallet(c));
    // What the shift paid is exactly the floors it won.
    let souls = 0; for (let f = 1; f < o.floor; f++) souls += floorPay(o.n, f).souls;
    expect(c.projects!.paid!.souls).toBe(souls);
  });
  it('the 200-floor cap still pays its bank (clockIn clocks out without marking the shift done first)', () => {
    let c = startOvertime(open(), 0);
    const o0 = c.projects!.overtime!;
    // Put the shift on its last floor with a bank, then win it by giving the heroes nothing to fight with.
    c = { ...c, projects: { ...c.projects!, overtime: { ...o0, floor: PROJECTS.overtime.maxFloors, bank: { souls: 7, bones: 9, crates: 0 } } } };
    const after = clockIn(c);
    if (after.projects!.overtime!.last?.won) expect(after.souls - c.souls).toBe(7 + floorPay(o0.n, PROJECTS.overtime.maxFloors).souls);
    else expect(after.souls - c.souls).toBe(7);
    expect(after.projects!.overtime!.done).toBe(true);
  });
});
