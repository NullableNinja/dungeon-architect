// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import type { CompanyState } from '../src/v04/engine/company';
import { CAREER_UNLOCK_LEVEL, RESPEC_GEMS, careerPaths, respecCareer } from '../src/v04/engine/careers';
import {
  autoCareerPath, autoCareers, careerChangeCost, careerChangeLabel, careerNoticeText, careerRole, clearCareerNotice, pathScore,
} from '../src/v04/engine/careerAuto';
import { isEarned } from '../src/v04/engine/unlocks';
import { postOf } from '../src/v04/engine/dungeon';

const DIRECTORY = 'tests/fixtures/saves';
const FIXTURES = (readdirSync(DIRECTORY) as string[]).filter(name => name.endsWith('.json')).sort();
const load = (name: string) => decodeSave(readFileSync(`${DIRECTORY}/${name}`, 'utf8') as string);
/** A golden save with Careers open (the 20 h company) and every career wiped, as a pre-v1.0 player might hold. */
const careerless = (): CompanyState => {
  const c = load('20h.json');
  return { ...c, monsters: c.monsters.map(({ career: _c, ...m }) => m), stats: { ...c.stats } } as CompanyState;
};
const nameOf = (m: { name?: string; type: string }) => m.name ?? m.type;

describe('automatic careers: the path', () => {
  it('a boss post takes a tank path; a support monster on a room post takes a support path; else the best general', () => {
    const c = careerless();
    let boss = 0, support = 0;
    for (const m of c.monsters) {
      const path = autoCareerPath(c, m)!;
      expect(careerPaths(m.type).map(p => p.id)).toContain(path.id);
      const role = careerRole(c, m);
      const tank = path.effects.some(e => e.kind === 'taunt' || e.kind === 'shield_start' || ((e.kind === 'stat_pct' || e.kind === 'post_stat_pct') && ['hp', 'def', 'res'].includes(e.stat)));
      const helps = path.effects.some(e => ['heal_pct', 'heal_post', 'cleanse_once', 'post_stat_pct', 'enemy_stat_pct'].includes(e.kind));
      const canTank = careerPaths(m.type).some(p => p.effects.some(e => e.kind === 'taunt' || e.kind === 'shield_start' || ((e.kind === 'stat_pct' || e.kind === 'post_stat_pct') && ['hp', 'def', 'res'].includes(e.stat))));
      if (role === 'boss') { boss++; if (canTank) expect(tank, `${m.type} on a boss post`).toBe(true); }
      if (role === 'support') { support++; expect(helps || !careerPaths(m.type).some(p => p.effects.some(e => ['heal_pct', 'heal_post', 'cleanse_once', 'post_stat_pct', 'enemy_stat_pct'].includes(e.kind)))).toBe(true); }
      if (role === 'general') expect(pathScore(path)).toBe(Math.min(...careerPaths(m.type).map(pathScore)));
      expect(role === 'boss').toBe(postOf(c, m.uid)?.post.kind === 'boss');
    }
    expect(boss).toBeGreaterThan(0);
    expect(support + boss).toBeGreaterThan(0);
  });
  it('is deterministic', () => {
    const c = careerless();
    for (const m of c.monsters) expect(autoCareerPath(c, m)?.id).toBe(autoCareerPath(c, m)?.id);
  });
});

describe('automatic careers: who gets one, and when', () => {
  it('every monster at Lv 10+ with no career gets one once Careers are open; the rest are untouched', () => {
    const c = careerless();
    expect(isEarned(c, 'careers')).toBe(true);
    const next = autoCareers(c);
    for (const m of next.monsters) {
      const before = c.monsters.find(x => x.uid === m.uid)!;
      if (before.level >= CAREER_UNLOCK_LEVEL) expect(m.career, m.uid).toBe(autoCareerPath(c, before)!.id);
      else expect(m.career).toBeUndefined();
      expect({ ...m, career: undefined }).toEqual({ ...before, career: undefined });
    }
    expect(next.careerNotice!.length).toBe(c.monsters.filter(m => m.level >= CAREER_UNLOCK_LEVEL).length);
    expect(autoCareers(next)).toBe(next); // idempotent: nobody left to give a path to
  });
  it('waits for Careers to open, never runs mid-raid, and keeps chosen paths', () => {
    const fresh = load('3h.json');
    const low = { ...fresh, monsters: fresh.monsters.map(m => ({ ...m, level: Math.max(m.level, CAREER_UNLOCK_LEVEL) })) };
    if (!isEarned(low, 'careers')) expect(autoCareers(low)).toBe(low);
    const c = careerless();
    const raiding = { ...c, raid: load('raid-roll.json').raid } as CompanyState;
    expect(autoCareers(raiding)).toBe(raiding);
    const chosen = { ...c, monsters: c.monsters.map((m, i) => (i === 0 && m.level >= CAREER_UNLOCK_LEVEL ? { ...m, career: careerPaths(m.type)[2]!.id } : m)) };
    expect(autoCareers(chosen).monsters[0]!.career).toBe(chosen.monsters[0]!.career);
  });
  it('the notice is one line for everyone, then clears', () => {
    const next = autoCareers(careerless());
    const text = careerNoticeText(next, nameOf)!;
    expect(text).toMatch(/^\d+ monsters started careers: .+ → .+, .+ → .+, .+ → .+, … · Change any time · first change free$/);
    expect(clearCareerNotice(next).careerNotice).toBeUndefined();
    expect(careerNoticeText(clearCareerNotice(next), nameOf)).toBeNull();
    const one = { ...next, careerNotice: next.careerNotice!.slice(0, 1) };
    expect(careerNoticeText(one, nameOf)).toMatch(/^1 monster started a career: .+ → .+ · Change any time · first change free$/);
  });
});

describe('automatic careers: the first change is free', () => {
  it('costs 0 gems the first time, then 30; the label says so', () => {
    const c = { ...autoCareers(careerless()), gems: 30 };
    const m = c.monsters.find(x => x.career)!;
    const other = careerPaths(m.type).find(p => p.id !== m.career)!;
    expect(careerChangeCost(m)).toBe(0);
    expect(careerChangeLabel(m)).toBe('Change path · Free');
    const once = respecCareer(c, m.uid, other.id);
    expect(once.gems).toBe(30);
    const after = once.monsters.find(x => x.uid === m.uid)!;
    expect(after.careerChanges).toBe(1);
    expect(careerChangeCost(after)).toBe(RESPEC_GEMS);
    expect(careerChangeLabel(after)).toBe(`Change path · ${RESPEC_GEMS} gems`);
    const twice = respecCareer(once, m.uid, m.career!);
    expect(twice.gems).toBe(0);
    expect(() => respecCareer(twice, m.uid, other.id)).toThrow(`A career change costs ${RESPEC_GEMS} gems.`);
  });
});

describe('automatic careers: saves', () => {
  it('a career-less save gets its paths on load, once; the notice and change counts survive a reload', () => {
    const loaded = decodeSave(encodeSave(careerless()));
    expect(loaded.monsters.filter(m => m.level >= CAREER_UNLOCK_LEVEL).every(m => m.career)).toBe(true);
    expect(loaded.careerNotice?.length).toBeGreaterThan(0);
    expect(decodeSave(encodeSave(loaded))).toEqual(loaded);
    const changed = { ...loaded, monsters: loaded.monsters.map((m, i) => (i === 0 ? { ...m, careerChanges: 2 } : i === 1 ? { ...m, careerChanges: -3 } : m)) };
    const back = decodeSave(encodeSave(changed));
    expect(back.monsters[0]!.careerChanges).toBe(2);
    expect(back.monsters[1]!.careerChanges).toBeUndefined();
    expect(decodeSave(encodeSave({ ...loaded, careerNotice: [{ uid: 1 }, 'x'] as never })).careerNotice).toBeUndefined();
  });
  for (const name of FIXTURES) {
    it(`${name}: re-encodes to itself after the one-time repair`, () => {
      const once = load(name);
      expect(decodeSave(encodeSave(once))).toEqual(once);
      expect(once.monsters.every(m => m.career || m.level < CAREER_UNLOCK_LEVEL || !isEarned(once, 'careers') || !!once.raid)).toBe(true);
    });
  }
});
