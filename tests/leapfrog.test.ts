// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { decodeSave, encodeSave } from '../src/v04/engine/save'; // first: the engine's import order
import type { CompanyState } from '../src/v04/engine/company';
import { featureOn, setFeature } from '../src/v04/engine/features';
import { capFor, capRow, crewGradeOpen, monsterLevelCapFor, setCaps, whyCapped } from '../src/v04/engine/caps';
import { leapfrogDungeon } from '../src/v04/engine/leapfrog';
import { LEAPFROG, stampLeapfrog, stepsAt } from '../src/v04/engine/leapfrogSteps';
import { LEAPFROG_HEROES, heroLevelCap, heroStep, ladderLevelCap, levelForSteps, releaseExpansion, villainStep } from '../src/v04/engine/leapfrogHeroes';
import { expansionHeld } from '../src/v04/engine/leapfrog';
import { leapfrogMonsterLevel } from '../src/v04/engine/leapfrog';
import { LADDER, ladderPowerOf, rivalPower } from '../src/v04/engine/rivalLadder';
import { capSteps, clearanceLevel, gated, leader, sideCaps } from '../src/v04/engine/leapfrogView';
import { leapfrogGo } from '../src/v04/engine/leapfrogGo';
import { heroCapped, heroGearChoices, heroLevel, heroPowerMult, trainHero } from '../src/v04/engine/heroRoster';
import { recordLadder } from '../src/v04/engine/rivalLadder';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { newCompany } from '../src/v04/engine/company';
import { recruitHero } from '../src/v04/engine/siteVisitAgents';
import { siteCompany } from '../tools/sim/siteVisit';

const hero = { card: 'card-lf', cls: 'mage' as const, name: 'Lee', look: 'a' };
/** An unlock-point company with one hero, `best` ladder levels and the leapfrog base set to `base`. */
const at = (best: number, base?: number): CompanyState => {
  const c = recruitHero(siteCompany('leapfrog'), hero, 0).company;
  return stampLeapfrog({ ...c, gold: 1e12, rivalLadder: { best, current: best + 1, ...(base === undefined ? {} : { lfBase: base }) } });
};
// The mechanism is checked on fixed step sizes (5 levels a step, 2 past level 100, the class clear 1 step, no 10th-level step, heroes lead by 1); the shipped tuning is checked below.
const TUNED = { ...LEAPFROG };
beforeEach(() => { setFeature('rivalLadder', true); setFeature('leapfrog', true); setCaps(false); Object.assign(LEAPFROG, { levelsPerStep: 5, levelsPerStepLate: 2, classSteps: 1, tenthSteps: 0, heroSlack: 1, endFrom: 1000 }); });
afterEach(() => { setFeature('rivalLadder', null); setFeature('leapfrog', null); setCaps(null); Object.assign(LEAPFROG, TUNED); });

describe('leapfrog: the shipped step sizes (Q2\u2019s study, 2026-12-27)', () => {
  it('class 1: a hero step every 18 levels and at every 10th; 3 for clearing it; then one a level; heroes may lead by 2; levelForSteps inverts stepsAt', () => {
    Object.assign(LEAPFROG, TUNED);
    // Q2's official run, 36/36 green on this tuning (the lead, 2026-12-27); the end-of-class steps are off (endFrom 100).
    expect([TUNED.levelsPerStep, TUNED.tenthSteps, TUNED.endFrom, TUNED.classSteps, TUNED.levelsPerStepLate, TUNED.slack, TUNED.heroSlack]).toEqual([18, 1, 100, 3, 1, 1, 2]);
    expect([9, 10, 18, 20, 99, 100, 101, 110].map(stepsAt)).toEqual([0, 1, 2, 3, 14, 17, 18, 27]);
    Object.assign(LEAPFROG, { endFrom: 85 }); // the knob, when on: steps at 85 and 95
    expect([84, 85, 95, 100].map(stepsAt)).toEqual([12, 13, 16, 19]);
    Object.assign(LEAPFROG, TUNED);
    for (let s = 0; s < 60; s++) { const l = levelForSteps(s); expect(stepsAt(l)).toBeGreaterThanOrEqual(s); if (l > 0) expect(stepsAt(l - 1)).toBeLessThan(s); }
  });
});

describe('leapfrog: the switch', () => {
  // v0.36.1 (the lead's flip): leapfrog ships live; with the switch off nothing changes.
  it('ships live from v0.36.1; off changes nothing', () => {
    setFeature('leapfrog', null);
    expect(featureOn('leapfrog')).toBe(true);
    setFeature('leapfrog', false);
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
    expect(whyCapped(c, 'monsterLevel')).toBe('Opens with rival ladder progress');
    expect(whyCapped(c, 'crewGrade', 'mythic')).toBe('Opens with rival ladder progress');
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

describe('leapfrog: the frontier gate (Market Research clearance, lead 2026-12-27)', () => {
  /** The company with its HQ track cut so dungeon `n` is the last one, cleared. */
  const heldAt = (c: CompanyState, n: number): CompanyState => ({ ...c, dungeons: c.dungeons.filter(d => d.n <= n).map(d => (d.n === n ? { ...d, cleared: true } : d)) });
  it('clearing dungeon n opens n + 1 only while the heroes\u2019 step ≥ n − slack', () => {
    const c = at(0, 0); // heroes at step 0
    expect(expansionHeld(c, 1)).toBe(false);
    expect(expansionHeld(c, 2)).toBe(true);
    expect(expansionHeld(at(5, 0), 2)).toBe(false); // step 1 = 2 − slack
    setFeature('leapfrog', false);
    expect(expansionHeld(c, 99)).toBe(false);
    setFeature('leapfrog', true);
    expect(expansionHeld(at(0), 99)).toBe(false); // no gate before the first ladder trip
  });
  it('a held expansion says what it needs, and opens once the heroes step', () => {
    const n = Math.max(2, villainStep(at(0)));
    const held = heldAt(at(0, 0), n);
    expect(held.dungeons.at(-1)!.n).toBe(n);
    expect(gated(held)).toBe(true);
    const level = clearanceLevel(held)!;
    expect(sideCaps(held).line).toBe(`Expansion on hold: clear rival level ${level} for Market Research`);
    expect(sideCaps(held).capped.expansion).toBe(true);
    expect(releaseExpansion(held)).toBe(held);
    const cleared = stampLeapfrog({ ...held, rivalLadder: { ...held.rivalLadder!, best: level } }); // a ladder trip stamps lfAt
    const out = releaseExpansion(cleared);
    expect(out.dungeons.at(-1)!.n).toBe(n + 1);
    expect(gated(out)).toBe(false);
    expect(releaseExpansion(out)).toBe(out);
  });
  it('a ladder trip that grants the clearance opens the next dungeon', () => {
    const n = Math.max(2, villainStep(at(0)));
    const held = heldAt(at(0, 0), n);
    const level = clearanceLevel(held)!;
    const out = recordLadder({ ...held, rivalLadder: { ...held.rivalLadder!, best: level - 1, current: level } }, { level, completed: true } as never);
    expect(out.dungeons.at(-1)!.n).toBe(n + 1);
  });
});

describe('leapfrog: the gate in a real raid', () => {
  /** A fresh company whose only dungeon (D1) is cleared, with no D2: what a held expansion looks like at D1. */
  const heldD1 = (ladder?: CompanyState['rivalLadder']): CompanyState => {
    const c = newCompany('lf-raid');
    return stampLeapfrog({ ...c, dungeons: c.dungeons.map(d => ({ ...d, cleared: true })), ...(ladder ? { rivalLadder: ladder } : {}) });
  };
  it('a won replay at a held frontier opens the next dungeon once the gate allows (a save that played with leapfrog)', () => {
    const out = finishRaid(startRaid(heldD1({ best: 0, current: 1, lfBase: 0 }), 1), true);
    expect(out.dungeons.some(d => d.n === 2)).toBe(true);
    setFeature('leapfrog', false); // the switch turned off later: the save still gets its next dungeon
    expect(finishRaid(startRaid(heldD1({ best: 0, current: 1, lfBase: 0 }), 1), true).dungeons.some(d => d.n === 2)).toBe(true);
  });
  it('a save that never played with leapfrog keeps today\u2019s rule: a replay opens nothing', () => {
    setFeature('leapfrog', false);
    expect(finishRaid(startRaid(heldD1(), 1), true).dungeons.some(d => d.n === 2)).toBe(false);
  });
});

describe('leapfrog: the GO task source for nextTask (H1\u2019s contract)', () => {
  const heldAt = (c: CompanyState, n: number): CompanyState => ({ ...c, dungeons: c.dungeons.filter(d => d.n <= n).map(d => (d.n === n ? { ...d, cleared: true } : d)) });
  it('Market Research while the gate holds, with the same words and level as leapfrogView', () => {
    const n = Math.max(2, villainStep(at(0)));
    const held = heldAt(at(0, 0), n);
    expect(gated(held)).toBe(true);
    const row = leapfrogGo(held)!;
    expect(row).toEqual({ id: 'market-research', title: `Market Research: rival level ${clearanceLevel(held)}`, sub: 'Expansion on hold', why: sideCaps(held).line, go: { place: 'tavern' } });
  });
  it('a ladder trip while leapfrog\u2019s own cap holds a monster, matching the GO line', () => {
    const c = at(10, 2);
    const cap = capFor(c, 'monsterLevel');
    const held = { ...c, monsters: c.monsters.map(m => ({ ...m, level: cap })) };
    const row = leapfrogGo(held)!;
    expect(row.id).toBe('ladder-trip');
    expect(row.sub).toBe(`Monsters held at level ${cap}`);
    expect(row.why).toBe(sideCaps(held).line);
    expect(row.replacesPaid).toBe(true);
    expect(row.go).toEqual({ place: 'tavern' });
  });
  it('nothing otherwise: switch off, before the first trip, or nothing held', () => {
    expect(leapfrogGo(at(10, 2))).toBeNull();
    expect(leapfrogGo(at(0))).toBeNull();
    setFeature('leapfrog', false);
    expect(leapfrogGo(heldAt(at(0, 0), 5))).toBeNull();
  });
});

describe('leapfrog: GO lists the Market Research clearance (H1\u2019s task source, h1-027)', () => {
  it('a held save gets the row in the upgrade tier, routed to the Tavern, and nothing once it is released', async () => {
    const { nextTask, setTaskSource } = await import('../src/v04/engine/nextTask');
    const raw = decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8'))!;
    const n = raw.dungeons.filter(d => d.cleared).at(-1)!.n;
    const { raid: _raid, ...idle } = raw;
    const held = stampLeapfrog({ ...idle, dungeons: raw.dungeons.filter(d => d.n <= n), rivalLadder: { best: 0, current: 1, lfBase: 0 } } as CompanyState);
    expect(gated(held)).toBe(true);
    setTaskSource(leapfrogGo);
    try {
      const now = Date.UTC(2026, 11, 26, 12), list = nextTask(held, now, '2026-12-26', 10);
      const row = list.find(t => t.id === 'market-research');
      expect(row, list.map(t => t.id).join(', ')).toMatchObject({ tier: 'upgrade', title: `Market Research: rival level ${clearanceLevel(held)}`, sub: 'Expansion on hold', go: { place: 'tavern' } });
      const open = stampLeapfrog({ ...held, rivalLadder: { ...held.rivalLadder!, best: clearanceLevel(held)! } });
      expect(nextTask(releaseExpansion(open), now, '2026-12-26', 10).some(t => t.id === 'market-research')).toBe(false);
    } finally { setTaskSource(null); }
  });
  it('main.tsx registers it lazily, only while the switch is on', () => {
    const main = readFileSync('src/main.tsx', 'utf8');
    expect(main).toMatch(/if \(featureOn\('leapfrog'\)\) void import\('\.\/v04\/engine\/leapfrogGo'\)\.then\(m => setTaskSource\(m\.leapfrogGo\)\);/);
    expect(main).not.toMatch(/^import [^;]*leapfrogGo/m);
  });
});
