// E2 · a monster held by the Endless Dungeon is neither idle nor a merge donor anywhere in the main game (doc 71 §3.5:
// "Monsters posted here work only here"). Guards in staffing.idleMonsters, goals.nowGoal, roster.promoteDonors and
// roster.promoteMonster, behind the `endless` switch.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { setFeature } from '../src/v04/engine/features';
import { postOf } from '../src/v04/engine/dungeon';
import { idleMonsters } from '../src/v04/engine/staffing';
import { nowGoal } from '../src/v04/engine/goals';
import { promoteDonors, promoteMonster } from '../src/v04/engine/roster';
import { monsterRarity } from '../src/v04/engine/recruit';
import { endlessHolds, openEndless, postToEndless } from '../src/v04/engine/endless';
import type { MonsterInstance } from '../src/v04/engine/types';

const load = (): CompanyState => ({ ...decodeSave(readFileSync('tests/fixtures/saves/8h.json', 'utf8')), raid: null, lastOutcome: null });
beforeEach(() => setFeature('endless', true));
afterEach(() => setFeature('endless', null));

/** The 8 h company with three benched clones of one monster (same type and rarity) and the first one held here. */
function setup() {
  const base = openEndless(load(), 0);
  const proto = base.monsters.find(m => !postOf(base, m.uid))!;
  const clone = (i: number): MonsterInstance => ({ ...proto, uid: `held-test:${i}`, keepLoadout: false, gear: {} });
  let c: CompanyState = { ...base, monsters: [...base.monsters, clone(1), clone(2), clone(3)] };
  c = postToEndless(c, 'held-test:1', { kind: 'boss', gate: 'final' });
  return c;
}

describe('held monsters are not free', () => {
  it('idleMonsters and the Next goal never count a held monster', () => {
    const c = setup();
    expect(endlessHolds(c, 'held-test:1')).toBe(true);
    expect(idleMonsters(c).map(m => m.uid)).not.toContain('held-test:1');
    // Hold every bench monster (the break room holds them): no "Post idle monsters" goal is left to offer.
    const bench = c.monsters.filter(m => !postOf(c, m.uid) && !endlessHolds(c, m.uid)).map(m => m.uid);
    const all: CompanyState = { ...c, endless: { ...c.endless!, spare: bench } };
    expect(idleMonsters(all)).toEqual([]);
    expect(nowGoal(all, 0).id.startsWith('post:')).toBe(false);
    setFeature('endless', false);
    expect(nowGoal(all, 0).id.startsWith('post:') || idleMonsters(all).length > 0).toBe(true); // off: they are free again
    setFeature('endless', true);
  });
  it('a held monster is never offered or taken as a merge donor', () => {
    const c = setup();
    const keep = c.monsters.find(m => m.uid === 'held-test:2')!;
    expect(monsterRarity(keep)).toBeTruthy();
    expect(promoteDonors(c, 'held-test:2').map(m => m.uid)).not.toContain('held-test:1');
    expect(() => promoteMonster(c, 'held-test:2', ['held-test:1', 'held-test:3'])).toThrow(/Endless Dungeon/);
  });
  it('with the switch off, nothing is held (the shipped game is unchanged)', () => {
    const c = setup();
    setFeature('endless', false);
    expect(idleMonsters(c).map(m => m.uid)).toContain('held-test:1');
  });
});
