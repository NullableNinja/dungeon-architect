/** H1 fh-h1-012 (the lead, docs/103 L-01): the threat level. */
import { describe, expect, it } from 'vitest';
import { HOLLOWS } from './boards';
import { fight, newShift, nextInvasion, resolve, roll, threatChoices, TUNING, withThreat } from './shift';
import { newProfile, readProfile, readShift, serialize, settle } from './save';
import type { CombatPort, ShiftState } from './types';

const CREW = [
  { id: 'c0', kind: 'goblin_grunt', level: 1, maxHp: 120 },
  { id: 'c1', kind: 'slime_intern', level: 1, maxHp: 140 },
  { id: 'c2', kind: 'imp_marketing', level: 1, maxHp: 110 },
];
const winCombat: CombatPort = { fight: crew => ({ won: true, log: [], crew: crew.map(c => ({ id: c.id, hp: c.hp, energy: c.energy })) }) };
const loseCombat: CombatPort = { fight: crew => ({ won: false, log: [], crew: crew.map(c => ({ id: c.id, hp: 0, energy: 0 })) }) };
const at = (s: ShiftState, node: string): ShiftState => ({ ...s, at: node, phase: { t: 'landed', roll: 1, at: node, path: [node] } });
const nodeOf = (type: string) => HOLLOWS.nodes.find(n => n.type === type)!.id;

describe('L-01 threat level', () => {
  it('a new shift starts at threat 0 unless prep names one', () => {
    expect(newShift({ boardId: 'hollows', crew: CREW, seed: 't' }).threat).toBe(0);
    expect(newShift({ boardId: 'hollows', crew: CREW, seed: 't', threat: 3 }).threat).toBe(3);
  });

  it('invasions gain one level per threat (and the preview shows it)', () => {
    const base = newShift({ boardId: 'hollows', crew: CREW, seed: 't' });
    const hard = newShift({ boardId: 'hollows', crew: CREW, seed: 't', threat: 2 });
    const a = resolve(at(base, HOLLOWS.gate)), b = resolve(at(hard, HOLLOWS.gate));
    if (a.phase.t !== 'battle' || b.phase.t !== 'battle') throw 0;
    expect(b.phase.enemies.map(e => e.level)).toEqual(a.phase.enemies.map(e => e.level + 2));
    expect(nextInvasion(hard).enemies.map(e => e.level)).toEqual(nextInvasion(base).enemies.map(e => e.level + 2));
    expect(b.phase.enemies.map(e => e.kind)).toEqual(a.phase.enemies.map(e => e.kind));
  });

  it('raiders gain one level per threat', () => {
    const raid = nodeOf('raid');
    const a = resolve(at(newShift({ boardId: 'hollows', crew: CREW, seed: 't' }), raid));
    const b = resolve(at(newShift({ boardId: 'hollows', crew: CREW, seed: 't', threat: 4 }), raid));
    if (a.phase.t !== 'battle' || b.phase.t !== 'battle') throw 0;
    expect(b.phase.enemies.map(e => e.level)).toEqual(a.phase.enemies.map(e => e.level + 4));
  });

  it('treasure pays +20% per threat', () => {
    const t = nodeOf('treasure');
    const g0 = resolve(at(newShift({ boardId: 'hollows', crew: CREW, seed: 't' }), t)).earned.gold;
    const g3 = resolve(at(newShift({ boardId: 'hollows', crew: CREW, seed: 't', threat: 3 }), t)).earned.gold;
    expect(g0).toBe(TUNING.treasureGold(0));
    expect(g3).toBe(Math.round(TUNING.treasureGold(0) * 1.6));
  });

  it('the clear pays +20% per threat (gold and ore)', () => {
    const last = (threat: number) => {
      const s = newShift({ boardId: 'hollows', crew: CREW, seed: 't', threat });
      const end = fight(resolve(at({ ...s, lap: HOLLOWS.laps - 1 }, HOLLOWS.gate)), winCombat);
      expect(end.phase).toEqual({ t: 'report', won: true });
      return end.earned;
    };
    expect(last(0)).toMatchObject({ gold: TUNING.clearGold, ore: TUNING.clearOre });
    expect(last(2)).toMatchObject({ gold: Math.round(TUNING.clearGold * 1.4), ore: Math.round(TUNING.clearOre * 1.4) });
  });

  it('a clear raises the profile’s reached threat by one; a loss never lowers it; replaying a lower threat keeps it', () => {
    const report = (threat: number, won: boolean, id: string): ShiftState => {
      const s = newShift({ boardId: 'hollows', crew: CREW, seed: id, shiftId: id, threat });
      return fight(resolve(at({ ...s, lap: HOLLOWS.laps - 1 }, HOLLOWS.gate)), won ? winCombat : loseCombat);
    };
    let p = newProfile();
    expect(p.threat).toBe(0);
    p = settle(p, report(0, true, 'a')); expect(p.threat).toBe(1);
    p = settle(p, report(1, true, 'b')); expect(p.threat).toBe(2);
    p = settle(p, report(2, false, 'c')); expect(p.threat).toBe(2);
    p = settle(p, report(0, true, 'd')); expect(p.threat).toBe(2);
    p = settle(p, report(0, true, 'd')); expect(p.threat).toBe(2); // idempotent
    expect(threatChoices(p)).toEqual([0, 1, 2]);
  });

  it('prep picks any reached threat and no higher', () => {
    const p = { ...newProfile(), threat: 2 };
    expect(withThreat(p, 5)).toBe(2);
    expect(withThreat(p, 1)).toBe(1);
    expect(withThreat(p, -3)).toBe(0);
    expect(withThreat(p, 1.7)).toBe(1);
  });

  it('saves: threat survives a reload; an older save without it reads as threat 0; a bad value is refused', () => {
    const s = roll(newShift({ boardId: 'hollows', crew: CREW, seed: 't', threat: 3 }), 2);
    expect(readShift(serialize(s)).state).toEqual(s);
    const { threat: _t, ...old } = s;
    expect(readShift(JSON.stringify(old)).state?.threat).toBe(0);
    expect(readShift(JSON.stringify({ ...s, threat: -1 })).failure).toBe('shape');
    expect(readShift(JSON.stringify({ ...s, threat: 'x' })).failure).toBe('shape');
    const prof = { ...newProfile(), threat: 4 };
    expect(readProfile(JSON.stringify(prof)).threat).toBe(4);
    const { threat: _p, ...oldProf } = prof;
    expect(readProfile(JSON.stringify(oldProf)).threat).toBe(0);
    expect(readProfile(JSON.stringify({ ...prof, threat: -2 })).threat).toBe(0);
  });
});
