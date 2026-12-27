import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { decodeSave, encodeSave } from '../src/v04/engine/save'; // first: the engine's import order
import type { CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { capFor, capRow, crewGradeOpen, monsterLevelCapFor, setCaps, whyCapped } from '../src/v04/engine/caps';
import { LEAPFROG, leapfrogDungeon } from '../src/v04/engine/leapfrog';
import { LEAPFROG_HEROES, heroLevelCap, heroStep, ladderLevelCap, villainStep } from '../src/v04/engine/leapfrogHeroes';
import { leapfrogMonsterLevel } from '../src/v04/engine/leapfrog';
import { LADDER, ladderPowerOf, rivalPower } from '../src/v04/engine/rivalLadder';
import { capSteps, leader, sideCaps } from '../src/v04/engine/leapfrogView';
import { heroCapped, heroGearChoices, heroLevel, heroPowerMult, trainHero } from '../src/v04/engine/heroRoster';
import { recordLadder } from '../src/v04/engine/rivalLadder';
import { recruitHero } from '../src/v04/engine/siteVisitAgents';
import { siteCompany } from '../tools/sim/siteVisit';

const hero = { card: 'card-lf', cls: 'mage' as const, name: 'Lee', look: 'a' };
/** An unlock-point company with one hero, `best` ladder levels and the leapfrog base set to `base`. */
const at = (best: number, base?: number): CompanyState => {
  const c = recruitHero(siteCompany('leapfrog'), hero, 0).company;
  return { ...c, gold: 1e12, rivalLadder: { best, current: best + 1, ...(base === undefined ? {} : { lfBase: base }) } };
};
beforeEach(() => { setFeature('rivalLadder', true); setFeature('leapfrog', true); setCaps(false); });
afterEach(() => { setFeature('rivalLadder', null); setFeature('leapfrog', null); setCaps(null); });

describe('leapfrog: the switch', () => {
  it('is off by default, and off changes nothing', () => {
    setFeature('leapfrog', null);
    const c = at(0, 0);
    expect(leapfrogDungeon(c)).toBeNull();
    expect(capFor(c, 'monsterLevel')).toBe(Infinity);
    expect(heroLevelCap(c)).toBe(Infinity);
    expect(sideCaps(c)).toMatchObject({ heroCap: Infinity, monsterCap: Infinity, rarityCap: undefined, capped: { heroes: false, monsters: false }, line: null });
    expect(recordLadder(c, { level: 1, completed: true } as never).rivalLadder?.lfBase).toBe(0);
    expect(recordLadder(at(0), { level: 1, completed: true } as never).rivalLadder?.lfBase).toBeUndefined();
  });
});

describe('leapfrog: the steps', () => {
  it('nothing is capped before the first ladder trip; that trip fixes the heroes\u2019 start at the villains\u2019 step', () => {
    const c = at(0);
    expect(heroStep(c)).toBeNull();
    expect(capFor(c, 'monsterLevel')).toBe(Infinity);
    const v = villainStep(c);
    expect(v).toBeGreaterThan(0);
    const filed = recordLadder(c, { level: 1, completed: false } as never);
    expect(filed.rivalLadder?.lfBase).toBe(v);
    expect(recordLadder({ ...filed, dungeons: filed.dungeons }, { level: 1, completed: true } as never).rivalLadder?.lfBase).toBe(v);
  });
  it('heroes step once a 10th ladder level; the gauge says who leads', () => {
    const v = villainStep(at(0));
    expect(capSteps(at(0, v))).toEqual({ villain: v, hero: v });
    expect(leader(at(0, v))).toBe('even');
    expect(capSteps(at(29, v)).hero).toBe(v + 5);
    expect(capSteps(at(104, v)).hero).toBe(v + 20 + 2); // 2 levels a step past level 100
    expect(leader(at(29, v))).toBe('heroes');
    expect(leader(at(0, v - 1))).toBe('villains');
    expect(leader(at(0))).toBe('even');
  });
});

describe('leapfrog: the villains\u2019 caps follow the heroes', () => {
  it('monster level (fitted to real play) and crew grade stop one step past the heroes\u2019; E8\u2019s caps still apply on top', () => {
    const c = at(10, 2); // heroes at step 2 + 10 / 5 = 4: the villains follow dungeon 4 + 1 + 1
    const row = capRow(4 + 1 + LEAPFROG.slack);
    expect(leapfrogDungeon(c)).toBe(6);
    expect(capFor(c, 'monsterLevel')).toBe(leapfrogMonsterLevel(6));
    expect(leapfrogMonsterLevel(6)).toBe(Math.round(16 + 1.45 * 6 + 2)); // Q2's fit: the top monster ≈ 16 + 1.45 × the frontier
    expect(monsterLevelCapFor(c, { level: 1, renewals: 0 })).toBe(Math.min(monsterLevelCapFor({ ...c, rivalLadder: undefined }, { level: 1, renewals: 0 }), leapfrogMonsterLevel(6)));
    expect(crewGradeOpen(c, row.crewGrade)).toBe(true);
    expect(crewGradeOpen(c, 'mythic')).toBe(false);
    setCaps(true);
    const e8 = capFor({ ...c, rivalLadder: undefined }, 'monsterLevel');
    expect(capFor(c, 'monsterLevel')).toBe(Math.min(e8, leapfrogMonsterLevel(6)));
  });
  it('the cap line names the ladder level that lifts it; the GO line too', () => {
    const c = at(10, 2);
    const cap = capFor(c, 'monsterLevel');
    expect(whyCapped(c, 'monsterLevel')).toBe(`Crew levels past ${cap} open with rival ladder progress`);
    expect(whyCapped(c, 'crewGrade', 'mythic')).toBe('Mythic crew open with rival ladder progress');
    const held = { ...c, monsters: c.monsters.map(m => ({ ...m, level: cap })) };
    const s = sideCaps(held);
    expect(s.capped.monsters).toBe(true);
    expect(s.line).toBe(`Monsters are held at level ${cap}: reach rival ladder level 15 to raise it`); // the next hero step: 3 × 5
  });
});

describe('leapfrog: the heroes\u2019 cap follows the villains', () => {
  it('a hero stops at 10 + 5 a dungeon cleared: training is refused, and levels past the cap add no power', () => {
    let c = at(0, 0);
    const cap = heroLevelCap(c);
    expect(cap).toBe(LEAPFROG_HEROES.base + LEAPFROG_HEROES.perDungeon * villainStep(c));
    for (let i = 0; i < cap; i++) c = trainHero(c, hero.card);
    expect(heroLevel(c, hero.card)).toBe(cap);
    expect(heroCapped(c, hero.card)).toBe(true);
    expect(() => trainHero(c, hero.card)).toThrow(/open with the next dungeon/);
    const over = { ...c, rivalLadder: { ...c.rivalLadder!, heroes: { [hero.card]: { trained: cap + 40 } } } };
    expect(heroPowerMult(over, hero.card)).toBe(heroPowerMult(c, hero.card));
    expect(sideCaps(c).line).toBe(`Heroes are held at level ${cap}: clear Dungeon ${villainStep(c) + 1} to raise it`);
    expect(sideCaps(c).capped.heroes).toBe(true);
  });
  it('the lead\u2019s lever: the agent\u2019s power stops at the rival\u2019s at the top ladder level the villains allow', () => {
    const v = villainStep(at(0));
    const c = at(0, v);
    const top = ladderLevelCap(c);
    expect(top).toBe((LEAPFROG.slack + 1) * LEAPFROG.levelsPerStep - 1); // heroes may hold step ≤ villains + slack
    expect(ladderPowerOf(c, 0, hero.card)).toBeLessThanOrEqual(rivalPower(top) * LADDER.bite + 1e-6); // the room is bite: no win past the cap
    expect(sideCaps({ ...c, rivalLadder: { ...c.rivalLadder!, best: top } }).capped.heroes).toBe(true);
    setFeature('leapfrog', false);
    expect(ladderLevelCap(c)).toBe(Infinity);
    expect(ladderPowerOf(c, 0, hero.card)).toBeGreaterThan(0);
  });
  it('the Blacksmith\u2019s hero gear choices cover every slot', () => {
    const g = heroGearChoices();
    for (const slot of ['weapon', 'armor', 'trinket'] as const) expect(g[slot].length).toBeGreaterThan(0);
  });
});

describe('leapfrog: saves', () => {
  it('the start step survives a save and a bad one is dropped', () => {
    expect(decodeSave(encodeSave(at(5, 3))).rivalLadder?.lfBase).toBe(3);
    expect(decodeSave(encodeSave({ ...at(5), rivalLadder: { best: 5, current: 6, lfBase: 'x' as never } })).rivalLadder?.lfBase).toBeUndefined();
  });
});
