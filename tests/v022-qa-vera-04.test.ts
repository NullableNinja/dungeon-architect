// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { clockIn, crewStamina, floorParty, projectFight, startOvertime, startTakeover } from '../src/v04/engine/projects';

/**
 * v0.22 QA, Vera's half (docs/audits/2026-12-25-v022-qa-vera.md §7). This file: VQ-28 (change
 * 20261225-claude-qa-vera-008): Overtime and Hostile Takeover kept crew HP per monster, with a missing entry read as
 * full HP, so a fresh monster posted mid-run stood in at 100% (stamina 97% → 100% in the probe). Now only the crew
 * stationed when the run started fights.
 */
const open = (): CompanyState => { const c = decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8')); return { ...c, raid: null, lastOutcome: null }; };
const BOSS = ['mini', 'mid', 'final'] as const;
/** The bench swap: the boss crew replaced by fresh monsters (the same monsters under new uids, at full HP). */
function swapBossCrew(c: CompanyState, n: number): CompanyState {
  const d = c.dungeons.find(x => x.n === n)!;
  const boss = new Set(BOSS.flatMap(g => d.bosses[g]));
  const fresh = (uid: string) => `${uid}-fresh`;
  return {
    ...c,
    monsters: [...c.monsters, ...c.monsters.filter(m => boss.has(m.uid)).map(m => ({ ...m, uid: fresh(m.uid) }))],
    dungeons: c.dungeons.map(x => (x.n === n ? { ...x, bosses: { mini: x.bosses.mini.map(fresh), mid: x.bosses.mid.map(fresh), final: x.bosses.final.map(fresh) } } : x)),
  };
}

describe('VQ-28: a mid-run re-posting does not refresh the crew', () => {
  it('Overtime: monsters posted after Clock in do not fight, and stamina does not jump back to 100%', () => {
    let c = startOvertime(open(), 0);
    // Up to 3 floors, stopping before one the crew would lose (a lost floor ends the shift by itself; under economy v2
    // the 20 h crew loses sooner). At least one floor is held, so the stamina has dropped.
    for (let k = 0; k < 3; k++) { const next = clockIn(c); if (next.projects!.overtime!.done) break; c = next; }
    const o = c.projects!.overtime!;
    expect(o.done).toBeFalsy();
    expect(o.floor).toBeGreaterThan(1);
    const before = crewStamina(c, o, o.n);
    expect(before).toBeLessThan(100);
    const swapped = swapBossCrew(c, o.n);
    // Before the fix the fresh crew read 100% and fought at full HP.
    expect(crewStamina(swapped, o, o.n)).toBeLessThan(100);
    const d = swapped.dungeons.find(x => x.n === o.n)!;
    const party = floorParty(swapped, o.n, o.run, o.floor);
    expect(party.length).toBeGreaterThan(0);
    let fought = 0;
    for (const gate of BOSS) {
      if (!d.bosses[gate].length) continue;
      // Without the shift's list (the old rule) the fresh crew fights; with it, nobody from the shift is posted there.
      const old = projectFight(swapped, o.n, { kind: 'boss', gate }, party, o.crewHp, 'vq28');
      if (old) fought++;
      expect(old?.units.filter(u => u.side === 'crew').every(u => u.id.endsWith('-fresh'))).not.toBe(false);
      expect(projectFight(swapped, o.n, { kind: 'boss', gate }, party, o.crewHp, 'vq28', o.crew)).toBeNull();
    }
    expect(fought).toBeGreaterThan(0);
    // The shift's crew list survives a reload.
    expect(decodeSave(encodeSave(c)).projects!.overtime!.crew).toEqual(o.crew);
  });
  it('the shift records the crew stationed at Clock in; a save without the list keeps the old rule (anyone posted)', () => {
    const c = startOvertime(open(), 0);
    const o = c.projects!.overtime!;
    expect(o.crew!.length).toBeGreaterThan(0);
    const { crew: _crew, ...legacy } = o;
    const back = decodeSave(encodeSave({ ...c, projects: { ...c.projects!, overtime: legacy } }));
    expect(back.projects!.overtime!.crew).toBeUndefined();
  });
  it('Hostile Takeover records its crew too', () => {
    const c = startTakeover(open(), 0);
    expect(c.projects!.takeover!.crew!.length).toBeGreaterThan(0);
  });
});
