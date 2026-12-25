// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../../../src/v04/engine/company';
import { decodeSave, encodeSave } from '../../../src/v04/engine/save';
import {
  PROJECTS, clockIn, clockOut, fileOvertime, fileTakeover, floorMult, floorPay, playOvertime, raiderFor, startOvertime, startTakeover, takeoverRoll,
} from '../../../src/v04/engine/projects';
import { badNumbers } from '../rex-helpers';

/**
 * Vera v0.22 exploit/economy audit: Special Projects (Hostile Takeover, Overtime).
 *   VERA22_PROBES=1 npx vitest run tests/audit-probes/vera22/projects.test.ts --reporter=verbose --silent=false
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA22_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const open = (): CompanyState => { const c = decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8')); return { ...c, raid: null, lastOutcome: null }; };
const wallet = (c: CompanyState) => ({ souls: c.souls, bones: c.bones ?? 0, inv: c.inventory.length, chests: c.chestsOpened ?? 0 });
const reload = (c: CompanyState) => decodeSave(encodeSave(c));

describe.skipIf(!ON)('vera22 Special Projects', () => {
  it('PJ1 Clock out is not idempotent: a second clockOut on a finished shift pays the whole bank again', () => {
    let c = startOvertime(open(), 0);
    for (let k = 0; k < 8 && !c.projects!.overtime!.done; k++) c = clockIn(c);
    const bank = c.projects!.overtime!.bank;
    const before = wallet(c);
    const once = clockOut(c);
    const twice = clockOut(once);
    const thrice = clockOut(twice);
    log('PJ1', { bank, before, once: wallet(once), twice: wallet(twice), thrice: wallet(thrice), doneAfterOnce: once.projects!.overtime!.done });
    expect(twice.souls - once.souls).toBe(0); // FAILS: pays bank.souls again
  });

  it('PJ1b a lost floor clocks out inside clockIn; a stale Clock out tap afterwards pays the bank a second time', () => {
    let c = startOvertime(open(), 0);
    for (let k = 0; k < PROJECTS.overtime.maxFloors + 2 && !c.projects!.overtime!.done; k++) c = clockIn(c);
    const o = c.projects!.overtime!;
    const stale = clockOut(c);
    log('PJ1b', { floorReached: o.floor - 1, lastWon: o.last?.won, bank: o.bank, afterLoss: wallet(c), afterStaleTap: wallet(stale), paidRecord: stale.projects!.paid });
    expect(stale.souls).toBe(c.souls); // FAILS
  });

  it('PJ2 leaving early never banks more than staying: souls paid = sum of floorPay for the floors won; souls are 1 unit a floor', () => {
    const base = open(); const n = startOvertime(base, 0).projects!.overtime!.n;
    const rows: unknown[] = [];
    for (const stop of [0, 1, 3, 8, 16, Infinity]) {
      const c = playOvertime(base, 0, stop);
      const o = c.projects!.overtime!;
      const won = o.floor - 1;
      let expectSouls = 0, expectBones = 0, expectCrates = 0;
      for (let f = 1; f <= won; f++) { const p = floorPay(n, f); expectSouls += p.souls; expectBones += p.bones; expectCrates += p.crate ? 1 : 0; }
      rows.push({ stop, won, souls: c.souls - base.souls, expectSouls, bones: (c.bones ?? 0) - (base.bones ?? 0), expectBones, crates: o.bank.crates, expectCrates });
      expect(c.souls - base.souls).toBe(expectSouls);
      expect(o.bank.crates).toBe(expectCrates);
    }
    log('PJ2', { n, floorPay1: floorPay(n, 1), floorPay40: floorPay(n, 40), rows });
    expect(PROJECTS.overtime.soulsPerFloor).toBe(1);
    expect(floorPay(n, 1).souls).toBe(floorPay(n, 50).souls); // flat
  });

  it('PJ3 reload before Clock in replays the same floor; a filed shift cannot be re-filed; restart needs a new ticket', () => {
    let c = startOvertime(open(), 0);
    c = clockIn(c);
    const a = clockIn(c), b = clockIn(reload(c));
    expect(JSON.stringify(a.projects!.overtime)).toBe(JSON.stringify(b.projects!.overtime));
    const done = playOvertime(open(), 0, 2);
    const filed = fileOvertime(done);
    expect(fileOvertime(filed)).toBe(filed);
    expect(() => startOvertime(filed, 0)).toThrow(/No Overtime shift left/);
    log('PJ3', { sameReplay: true, floor: a.projects!.overtime!.floor });
  });

  it('PJ4 Takeover: crates = milestones reached, each once; rolls after done and a second file do nothing; reload replays', () => {
    let c = startTakeover(open(), 0);
    const c0 = c;
    const mid: CompanyState[] = [];
    for (let g = 0; g < PROJECTS.takeover.maxTurns + 2 && !c.projects!.takeover!.done; g++) { c = takeoverRoll(c); if (g === 3) mid.push(c); }
    const t = c.projects!.takeover!;
    const crates = (c.chestsOpened ?? 0) - (c0.chestsOpened ?? 0);
    const after = takeoverRoll(takeoverRoll(c));
    expect(after).toBe(c);
    const f1 = fileTakeover(c), f2 = fileTakeover(f1);
    expect(f2).toBe(f1);
    // reload mid-run replays the same finish
    let r = reload(mid[0]!), s = mid[0]!;
    for (let g = 0; g < PROJECTS.takeover.maxTurns + 2 && !s.projects!.takeover!.done; g++) { s = takeoverRoll(s); r = takeoverRoll(r); }
    expect(r.projects!.takeover!.dmg).toBe(s.projects!.takeover!.dmg);
    expect(r.inventory.map(i => i.defId)).toEqual(s.inventory.map(i => i.defId));
    log('PJ4', { pct: Math.round((100 * t.dmg) / t.maxHp), milestones: t.milestones, cratesOpened: crates, paid: c.projects!.paid, turns: t.turn, laps: t.laps });
    expect(crates).toBe(t.milestones);
  });

  it('PJ5 deep dungeons: floor pay, floor parties and the raider stay finite to D1000 (save-guard ceiling)', () => {
    const rows: Record<string, unknown> = {};
    for (const n of [50, 200, 500, 1000]) {
      const p = floorPay(n, PROJECTS.overtime.maxFloors);
      const r = raiderFor(open(), n, 1);
      rows[n] = { souls: p.souls, bones: p.bones, raiderHp: r.maxHp, mult200: floorMult(PROJECTS.overtime.maxFloors) };
      expect(badNumbers({ p, hp: r.maxHp, atk: r.raider.stats })).toEqual([]);
      expect(Number.isFinite(p.souls * PROJECTS.overtime.maxFloors)).toBe(true);
    }
    log('PJ5', rows);
  });
});

import { crewStamina } from '../../../src/v04/engine/projects';
import { dungeonOf, type DungeonState } from '../../../src/v04/engine/dungeon';
const replaceDungeon = (c: CompanyState, d: DungeonState): CompanyState => ({ ...c, dungeons: c.dungeons.map(x => (x.n === d.n ? d : x)) });
/** Swap the boss-room crews of dungeons a and b (what a drag in Staffing does, one gate at a time). */
const swapBosses = (c: CompanyState, a: number, b: number): CompanyState => {
  const da = dungeonOf(c, a), db = dungeonOf(c, b);
  return replaceDungeon(replaceDungeon(c, { ...da, bosses: db.bosses }), { ...db, bosses: da.bosses });
};
describe.skipIf(!ON)('vera22 Special Projects: stamina', () => {
  it('PJ6 stamina is keyed by monster uid: rotating the boss crews with another dungeon between floors brings in a full-HP crew', () => {
    const base = open();
    const plain = playOvertime(base, 0);
    let c = startOvertime(base, 0);
    const n = c.projects!.overtime!.n;
    const other = n - 1;
    const stam: number[] = [];
    for (let g = 0; g < PROJECTS.overtime.maxFloors + 2 && !c.projects!.overtime!.done; g++) {
      if (g > 0) c = swapBosses(c, n, other); // alternate the two crews every floor
      stam.push(crewStamina(c, c.projects!.overtime!, n));
      c = clockIn(c);
    }
    log('PJ6', { n, plainFloors: plain.projects!.overtime!.floor - 1, plainSouls: plain.souls - base.souls, rotatedFloors: c.projects!.overtime!.floor - 1, rotatedSouls: c.souls - base.souls, stamina: stam.slice(0, 30) });
  });
});
