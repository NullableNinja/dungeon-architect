// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../../../src/v04/engine/company';
import { decodeSave } from '../../../src/v04/engine/save';
import { PROJECTS, bestDungeon, clockIn, clockOut, crewStamina, startOvertime, startTakeover, takeoverRoll, takeoverPct } from '../../../src/v04/engine/projects';
import { capacity, dungeonOf, station } from '../../../src/v04/engine/dungeon';

/**
 * Vera v0.29 (v1.0 candidate) exploit pass: VQ-28's sibling. Overtime fights at the boss rooms only (`rooms: false`), but
 * the shift's crew list (VQ-28) is every monster stationed in the dungeon at the start, minion rooms included. Those
 * room monsters never fight and keep full HP, so moving them into the boss rooms mid-shift brings in a fresh crew.
 *   VERA29_PROBES=1 npx vitest run tests/audit-probes/vera29/overtime-reserves.test.ts --reporter=verbose --silent=false
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA29_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const open = (f = '20h.json'): CompanyState => { const c = decodeSave(readFileSync(`tests/fixtures/saves/${f}`, 'utf8')); return { ...c, raid: null, lastOutcome: null }; };
const BOSS = ['mini', 'mid', 'final'] as const;
const wallet = (c: CompanyState) => ({ souls: c.souls, bones: c.bones ?? 0, inv: c.inventory.length });

/** Between floors: every boss seat whose occupant is knocked out (or worn under `wornPct`) takes a fresh room monster of the shift. */
function rotate(c: CompanyState, wornPct = 0): CompanyState {
  const o = c.projects!.overtime!;
  const n = o.n;
  let x = c;
  for (const gate of BOSS) {
    const d = dungeonOf(x, n);
    const roomCrew = Object.values(d.rooms).flat().filter(uid => o.crew!.includes(uid) && o.crewHp[uid] === undefined);
    if (!roomCrew.length) break;
    const max = new Map(x.monsters.map(m => [m.uid, m]));
    const cap = capacity(d, { kind: 'boss', gate }, x);
    const keep = d.bosses[gate].filter(uid => { const hp = o.crewHp[uid]; return hp === undefined || (wornPct === 0 ? hp > 0 : false); });
    const fresh: string[] = [];
    while (keep.length + fresh.length < cap && roomCrew.length) fresh.push(roomCrew.shift()!);
    if (!fresh.length || !max.size) continue;
    x = station(x, n, { kind: 'boss', gate }, [...keep, ...fresh]);
  }
  return x;
}
function run(c0: CompanyState, rotating: boolean, worn = 0) {
  let c = startOvertime(c0, 0);
  const n = c.projects!.overtime!.n;
  let rotations = 0;
  for (let g = 0; g < PROJECTS.overtime.maxFloors + 2 && !c.projects!.overtime!.done; g++) {
    if (rotating) { const r = rotate(c, worn); if (r !== c) rotations++; c = r; }
    c = clockIn(c);
  }
  const o = c.projects!.overtime!;
  return { n, floors: o.floor - 1, bank: o.bank, rotations, paid: { souls: c.souls - c0.souls, bones: (c.bones ?? 0) - (c0.bones ?? 0), items: c.inventory.length - c0.inventory.length } };
}

describe.skipIf(!ON)('vera29 Overtime reserves', () => {
  it('OT1 minion-room crew of the shift, moved into the boss rooms between floors, fights at full HP (VQ-28 sibling)', () => {
    const rows: Record<string, unknown> = {};
    for (const f of ['20h.json', 'v022-40h.json', '8h.json']) {
      const c0 = open(f);
      if (!bestDungeon(c0)) { rows[f] = 'no best dungeon'; continue; }
      let started: CompanyState;
      try { started = startOvertime(c0, 0); } catch (e) { rows[f] = (e as Error).message; continue; }
      const o = started.projects!.overtime!;
      const d = dungeonOf(c0, o.n);
      const roomCrew = Object.values(d.rooms).flat().length, bossCrew = BOSS.flatMap(g => d.bosses[g]).length;
      const honest = run(c0, false), rotated = run(c0, true), swapAll = run(c0, true, 1);
      rows[f] = { n: o.n, roomCrew, bossCrew, honest, rotated, swapAll };
      if (roomCrew > 0) expect(rotated.floors).toBeGreaterThanOrEqual(honest.floors);
    }
    log('OT1', rows);
  });

  it('OT2 the fresh room monster posted mid-shift reads full HP (stamina rises) although it was in the shift list', () => {
    const c0 = open();
    let c = startOvertime(c0, 0);
    for (let k = 0; k < 40 && !c.projects!.overtime!.done; k++) {
      const o = c.projects!.overtime!;
      if (BOSS.some(g => dungeonOf(c, o.n).bosses[g].some(uid => (o.crewHp[uid] ?? 1) <= 0))) break;
      c = clockIn(c);
    }
    const o = c.projects!.overtime!;
    const before = crewStamina(c, o, o.n);
    const after = rotate(c);
    log('OT2', { floor: o.floor, done: !!o.done, staminaBefore: before, staminaAfterRotate: crewStamina(after, o, o.n), moved: after !== c });
    expect(crewStamina(after, o, o.n)).toBeGreaterThan(before); // the VQ-28 symptom, through the minion rooms
  });

  it('OT3 Takeover: the same rotation (rooms fight there, so only an unvisited room helps)', () => {
    const c0 = open();
    let a = startTakeover(c0, 0), b = a;
    for (let g = 0; g < PROJECTS.takeover.maxTurns + 2 && !a.projects!.takeover!.done; g++) a = takeoverRoll(a);
    for (let g = 0; g < PROJECTS.takeover.maxTurns + 2 && !b.projects!.takeover!.done; g++) {
      const t = b.projects!.takeover!;
      const asOt = { ...b, projects: { ...b.projects!, overtime: { run: 0, seed: '', n: t.n, floor: 1, crewHp: t.crewHp, crew: t.crew, bank: { souls: 0, bones: 0, crates: 0 } } } } as CompanyState;
      const r = rotate(asOt);
      b = { ...r, projects: { ...b.projects!, takeover: t } };
      b = takeoverRoll(b);
    }
    log('OT3', { honest: { pct: takeoverPct(a.projects!.takeover!), ms: a.projects!.takeover!.milestones }, rotated: { pct: takeoverPct(b.projects!.takeover!), ms: b.projects!.takeover!.milestones } });
  });
});
