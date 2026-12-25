/**
 * v1.0 W7 R-057 (change 20261225-claude-v1-backlog-002): "Staff it" on a threat row that reads empty or Risky. The
 * strongest break-room monsters take the gate's open seats, a weak full gate swaps its weakest seat for a stronger free
 * monster (who moves to another open desk in the same dungeon, else the break room), and no other dungeon is touched.
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { capacity, newDungeon, postOf, station, type DungeonState } from '../src/v04/engine/dungeon';
import { startRaid } from '../src/v04/engine/raid';
import { monsterPower } from '../src/v04/engine/staffing';
import type { MonsterInstance } from '../src/v04/engine/types';
import { staffGate, staffGatePlan } from '../src/v04/ui/staffIt';
import { ThreatList } from '../src/v04/ui/Threat08';

const mk = (uid: string, level: number): MonsterInstance => ({ uid, type: 'goblin_grunt', level, xp: 0, gear: {}, name: uid, rarity: 'common' });
const empty = (d: DungeonState): DungeonState => ({ ...d, bosses: { mini: [], mid: [], final: [] }, rooms: Object.fromEntries(Object.keys(d.rooms).map(k => [k, []])) });
/** Dungeon 1 cleared (staffed by `old`), dungeon 2 the frontier; everyone else in the break room. */
function office(monsters: MonsterInstance[]): CompanyState {
  const c = newCompany('staff-it');
  const d1 = { ...empty(newDungeon('staff-it', 1)), cleared: true, manager: { level: 1 } };
  return { ...c, gold: 1e6, monsters, dungeons: [d1, empty(newDungeon('staff-it', 2))], nextUid: 500 };
}
const roomOf = (d: DungeonState) => Number(Object.keys(d.rooms)[0]);
const others = (c: CompanyState, n: number) => JSON.stringify(c.dungeons.filter(d => d.n !== n));

describe('v1.0 R-057 Staff it', () => {
  it('fills an empty gate with the strongest break-room monsters, in that dungeon only', () => {
    let c = office([mk('old', 30), mk('weak', 1), mk('strong', 12), mk('mid', 6)]);
    c = station(c, 1, { kind: 'room', tile: roomOf(c.dungeons[0]!) }, ['old']);
    const cap = capacity(c.dungeons[1]!, { kind: 'boss', gate: 'mini' }, c);
    const plan = staffGatePlan(c, 2, 'mini');
    expect(plan.blocked).toBeNull();
    const want = ['strong', 'mid', 'weak'].slice(0, cap);
    expect(plan.seated).toEqual(want);
    expect(plan.company.dungeons[1]!.bosses.mini).toEqual(want);
    expect(others(plan.company, 2)).toBe(others(c, 2)); // dungeon 1 (and its level-30 guard) untouched
    expect(postOf(plan.company, 'old')?.n).toBe(1);
    expect(staffGate(2, 'mini')(c)).toEqual(plan.company);
  });

  it('swaps a weak full gate for a stronger free monster; the one sent back takes another open desk here', () => {
    let c = office([mk('weak', 1), mk('strong', 20)]);
    const cap = capacity(c.dungeons[1]!, { kind: 'boss', gate: 'mini' }, c);
    const seated = cap > 1 ? [mk('pad', 25)] : [];
    c = { ...c, monsters: [...c.monsters, ...seated] };
    c = station(c, 2, { kind: 'boss', gate: 'mini' }, ['weak', ...seated.map(m => m.uid)]);
    const plan = staffGatePlan(c, 2, 'mini');
    expect(plan.seated).toEqual(['strong']);
    expect(plan.benched).toEqual(['weak']);
    expect(plan.company.dungeons[1]!.bosses.mini).toContain('strong');
    expect(plan.company.dungeons[1]!.bosses.mini).not.toContain('weak');
    expect(postOf(plan.company, 'weak')?.n).toBe(2); // the next open desk in dungeon 2 (staffAll, only: 2)
    expect(others(plan.company, 2)).toBe(others(c, 2));
    // Already the strongest: nothing left to do, the button says why.
    const again = staffGatePlan(plan.company, 2, 'mini');
    expect(again.seated).toEqual([]);
    expect(again.blocked).toMatch(/Nobody stronger is free/);
    expect(monsterPower(c, c.monsters.find(m => m.uid === 'strong')!)).toBeGreaterThan(monsterPower(c, c.monsters.find(m => m.uid === 'weak')!));
  });

  it('never pulls a monster from another dungeon, and is locked during a fight', () => {
    let c = office([mk('old', 30)]);
    c = station(c, 1, { kind: 'room', tile: roomOf(c.dungeons[0]!) }, ['old']);
    expect(staffGatePlan(c, 2, 'final').blocked).toMatch(/Nobody stronger is free/);
    const room2 = station({ ...c, monsters: [...c.monsters, mk('guard', 2)] }, 2, { kind: 'room', tile: roomOf(c.dungeons[1]!) }, ['guard']);
    const fighting = { ...room2, monsters: [...room2.monsters, mk('free', 5)], raid: { ...startRaid(room2, 2).raid!, stage: 'battle' as const } } as CompanyState;
    expect(staffGatePlan(fighting, 2, 'final').blocked).toBe('Stations are locked during a fight.');
  });

  it('the Incident Report threat rows carry the button on empty or Risky gates only, with an accessible name', () => {
    const o = office([mk('guard', 3), mk('a', 3)]);
    const c = startRaid(station(o, 2, { kind: 'room', tile: roomOf(o.dungeons[1]!) }, ['guard']), 2);
    const html = renderToStaticMarkup(<ThreatList company={c} act={() => {}} />);
    expect(html).toContain('data-staff-it="mini"');
    expect(html).toContain('aria-label="Staff it: Mini-boss"');
    expect(renderToStaticMarkup(<ThreatList company={c} />)).not.toContain('data-staff-it');
  });
});
