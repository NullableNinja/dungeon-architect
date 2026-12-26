// H1 bug 1: with too few monsters for every boss desk, staffing leaves a boss room empty while another has two,
// and the advice ("Post someone in the Mini-boss room") loops. Staffing now covers every boss room first.
import { describe, expect, it } from 'vitest';
import { hire } from '../src/v04/engine/actions';
import { postIdle } from '../src/v04/engine/advice';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon, type DungeonState } from '../src/v04/engine/dungeon';
import { nextSteps } from '../src/v04/engine/nextStep';
import { autoStaff, staffAll } from '../src/v04/engine/staffing';
import type { MonsterInstance } from '../src/v04/engine/types';

const mk = (uid: string, level: number): MonsterInstance => ({ uid, type: 'goblin_grunt', level, xp: 0, gear: {}, name: uid, rarity: 'common' });
const empty = (d: DungeonState): DungeonState => ({ ...d, bosses: { mini: [], mid: [], final: [] }, rooms: Object.fromEntries(Object.keys(d.rooms).map(k => [k, []])) });
const bare = (monsters: MonsterInstance[]): CompanyState => ({ ...newCompany('h1'), monsters, dungeons: [empty(newDungeon('h1', 1))], nextUid: 500 });

describe('H1 bug 1: every boss room is covered before any gets a second monster', () => {
  it('fresh company: the free hire goes to the Mini-boss room and the advice moves on', () => {
    const c = hire(newCompany('h1'), 0);
    const d = c.dungeons[0]!;
    expect(d.bosses.final).toHaveLength(3);
    expect(d.bosses.mini).toHaveLength(1);
    expect(d.bosses.mid).toHaveLength(0);
    // The advice names the room staffing fills next, and a second hire fills it.
    expect(nextSteps(c, 0, '2026-12-26', 3).map(s => s.text)).toContain('Post someone in the Mid-boss room');
    const c2 = hire(c, 0);
    expect(c2.dungeons[0]!.bosses.mid).toHaveLength(1);
    expect(nextSteps(c2, 0, '2026-12-26', 3).some(s => s.id.startsWith('boss-desk:'))).toBe(false);
  });
  it('staffAll, autoStaff and the advice fix agree: three monsters cover three boss rooms, strongest in the Heart', () => {
    const c = bare([mk('a', 5), mk('b', 3), mk('c', 1)]);
    for (const after of [staffAll(c).company, autoStaff(c, 1), postIdle(c, 1)]) {
      const { bosses } = after.dungeons[0]!;
      expect(bosses).toEqual({ mini: ['c'], mid: ['b'], final: ['a'] });
    }
  });
  it('a short crew covers the boss rooms in route order (the lead\'s ruling); the advice names the next one', () => {
    const one = staffAll(bare([mk('a', 5)])).company;
    expect(one.dungeons[0]!.bosses).toEqual({ mini: ['a'], mid: [], final: [] });
    expect(nextSteps(one, 0, '2026-12-26', 3)[0]?.text).toBe('Post someone in the Mid-boss room');
    const two = staffAll(bare([mk('a', 5), mk('b', 3)])).company;
    expect(two.dungeons[0]!.bosses).toEqual({ mini: ['b'], mid: ['a'], final: [] });
    expect(nextSteps(two, 0, '2026-12-26', 3)[0]?.text).toBe('Post someone in the Dungeon Heart');
  });
  it('a full crew is seated as before: Heart first, strongest first', () => {
    const ms = Array.from({ length: 12 }, (_, i) => mk(`m${String(i).padStart(2, '0')}`, 20 - i));
    const after = staffAll(bare(ms)).company.dungeons[0]!;
    expect(after.bosses.final).toEqual(['m00', 'm01', 'm02']);
    expect(after.bosses.mid).toEqual(['m03', 'm04']);
    expect(after.bosses.mini).toEqual(['m05']);
  });
});

// H1, Q1-014 (20261226-claude-h1-005): the 3h save's loss advised "Train Grit · 291 gold" while 11 monsters sat idle,
// several stronger than the lost dungeon's weakest guards. The free swap (Best team) is offered and comes first.
describe('Q1-014: staffing advice before training', () => {
  it('the 3h save: a free Best team swap for the lost dungeon tops the fixes, ahead of Train', async () => {
    // @ts-ignore -- Node built-in fixture read; the browser project has no Node types.
    const { readFileSync } = await import('node:fs');
    const { decodeSave } = await import('../src/v04/engine/save');
    const { getStronger, crewPower } = await import('../src/v04/engine/advice');
    const c = decodeSave(readFileSync('tests/fixtures/saves/3h.json', 'utf8'))!;
    const rows = getStronger(c);
    expect(rows[0]!.kind).toBe('staff');
    expect(rows[0]!.cost).toBeNull();
    expect(rows.findIndex(a => a.kind === 'staff')).toBeLessThan(rows.findIndex(a => a.kind === 'train'));
    const after = rows[0]!.apply(c), n = c.lastOutcome!.dungeon;
    expect(crewPower(after, n)).toBeGreaterThan(crewPower(c, n));
  });
});

// H1, Q1-004 (20261226-claude-h1-006): the NOW card said "Move a monster into the Mini-boss room" with nobody idle,
// and its tap led to an empty break room. With a free hire waiting, one tap now hires, and the hire guards that room.
describe('Q1-004: the NOW card for an empty boss room', () => {
  it('with a free hire waiting, the card hires in one tap and the hire guards the empty boss room', async () => {
    const { uxNextSteps } = await import('../src/v04/ui/ux2/nowSteps');
    const c = newCompany('q1-004', 0, { firstSession: true });
    const row = uxNextSteps(c, 0, '2026-12-26', 3).find(s => s.id.startsWith('boss-desk:'))!;
    expect(row.text).toBe('Hire a monster for the Mini-boss room');
    expect(row.cost).toBe('Free');
    expect('apply' in row.go).toBe(true);
    const after = row.apply!(c);
    expect(after.monsters.length).toBe(c.monsters.length + 1);
    expect(after.dungeons[0]!.bosses.mini).toHaveLength(1);
  });
  it('with no free hire, it still says to move a guard in (the drawer has that button)', async () => {
    const { uxNextSteps } = await import('../src/v04/ui/ux2/nowSteps');
    const c0 = newCompany('q1-004', 0, { firstSession: true });
    const c = { ...c0, tavern: { ...c0.tavern, candidates: [] } };
    const row = uxNextSteps(c, 0, '2026-12-26', 3).find(s => s.id.startsWith('boss-desk:'))!;
    expect(row.text).toBe('Move a monster into the Mini-boss room');
  });
});
