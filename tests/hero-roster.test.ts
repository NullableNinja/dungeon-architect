import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { decodeSave, encodeSave } from '../src/v04/engine/save'; // first: the engine's import order
import type { CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import {
  HEROES, heroCapped, heroInvestBonus, equipHero, forgeHeroGear, heroForgeCost, heroGear, heroItemPct, heroLevel, heroPowerMult, heroTrainCost, heroUpgradeCost, isHero, trainHero, tripLevel, upgradeHeroGear, wornByHero,
} from '../src/v04/engine/heroRoster';
import { ladderPowerOf } from '../src/v04/engine/rivalLadder';
import { heroLevelCap } from '../src/v04/engine/leapfrogHeroes';
import { beginVisit } from '../src/v04/engine/siteVisit';
import { recruitHero } from '../src/v04/engine/siteVisitAgents';
import { siteCompany } from '../tools/sim/siteVisit';
import { CONTENT, gearDef } from '../src/v04/engine/content';

beforeEach(() => { setFeature('rivalLadder', true); });
afterEach(() => { setFeature('rivalLadder', null); setFeature('leapfrog', null); });
const hero = { card: 'card-hero', cls: 'mage' as const, name: 'Mei', look: 'a' };
/** An unlock-point company with one hero on the roster and gold to spend. */
const withHero = (): CompanyState => ({ ...recruitHero(siteCompany('hero-roster'), hero, 0).company, gold: 1e9 });
const weapon = CONTENT.gear.find(g => gearDef(g.id).slot === 'weapon')!.id;
const armor = CONTENT.gear.find(g => gearDef(g.id).slot === 'armor')!.id;

describe('hero roster: who and how strong', () => {
  it('the heroes are the Field Agent roster; a new hero adds no power', () => {
    const c = withHero();
    expect(isHero(c, hero.card)).toBe(true);
    expect(isHero(c, 'stranger')).toBe(false);
    expect(heroLevel(c, hero.card)).toBe(0);
    expect(heroPowerMult(c, hero.card)).toBe(1);
  });
  it('the trip level follows Seniority with no cap', () => {
    expect([0, 15, 45, 15 * 55, 15 * 210].map(tripLevel)).toEqual([0, 1, 2, 10, 20]);
  });
});

describe('hero roster: gold training', () => {
  it('each level costs more; it adds +3% power a level; only roster heroes train', () => {
    let c = withHero();
    const first = heroTrainCost(c, hero.card);
    c = trainHero(c, hero.card);
    expect(c.gold).toBe(1e9 - first);
    expect(heroTrainCost(c, hero.card)).toBe(2 * first);
    c = trainHero(c, hero.card);
    expect(heroLevel(c, hero.card)).toBe(2);
    expect(heroPowerMult(c, hero.card)).toBeCloseTo(1 + heroInvestBonus(2 * HEROES.levelPct / 100), 10);
    expect(() => trainHero(c, 'stranger')).toThrow(/roster/);
    expect(() => trainHero({ ...c, gold: 0 }, hero.card)).toThrow(/costs/);
  });
});

describe('hero roster: hero gear', () => {
  it('the Blacksmith forges it into its own list (never the stockroom), upgrades it, and a hero wears it by slot', () => {
    let c = withHero();
    const inv = c.inventory.length;
    c = forgeHeroGear(c, weapon, 'rare');
    expect(c.inventory.length).toBe(inv);
    const item = heroGear(c)[0]!;
    expect(item).toMatchObject({ defId: weapon, rarity: 'rare', level: 1 });
    expect(c.gold).toBe(1e9 - heroForgeCost(siteCompany('hero-roster'), 'rare'));
    const cost = heroUpgradeCost(c, item);
    expect(cost).toBe(Math.round(heroForgeCost(c, 'rare') * HEROES.upgradeForges));
    const gold = c.gold;
    c = upgradeHeroGear(c, item.uid);
    expect(heroGear(c)[0]!.level).toBe(2);
    expect(c.gold).toBe(gold - cost);
    expect(() => equipHero(c, hero.card, 'armor', item.uid)).toThrow(/weapon slot/);
    c = equipHero(c, hero.card, 'weapon', item.uid);
    expect(wornByHero(c, item.uid)).toBe(hero.card);
    expect(heroPowerMult(c, hero.card)).toBeCloseTo(1 + heroInvestBonus(heroItemPct({ rarity: 'rare', level: 2 }) / 100), 10);
    expect(cost).toBeGreaterThan(0);
    c = equipHero(c, hero.card, 'weapon', null);
    expect(wornByHero(c, item.uid)).toBeUndefined();
    expect(heroPowerMult(c, hero.card)).toBe(1);
  });
  it('an item moves from one hero to another', () => {
    const two = { card: 'card-two', cls: 'cleric' as const, name: 'Jo', look: 'b' };
    let c = { ...recruitHero(withHero(), two, 0).company, gold: 1e9 };
    c = forgeHeroGear(c, armor, 'epic');
    const uid = heroGear(c)[0]!.uid;
    c = equipHero(equipHero(c, hero.card, 'armor', uid), two.card, 'armor', uid);
    expect(wornByHero(c, uid)).toBe(two.card);
    expect(c.rivalLadder?.heroes?.[hero.card]?.gear?.armor).toBeUndefined();
  });
});

describe('hero roster: diminishing returns (lead 2026-12-27)', () => {
  it('training and gear together never pass +30%, and each spend adds less than the one before', () => {
    expect(heroInvestBonus(0)).toBe(0);
    expect(heroInvestBonus(0.03)).toBeGreaterThan(0.028);
    expect(heroInvestBonus(100)).toBeLessThanOrEqual(HEROES.investCap);
    const steps = [0, 0.1, 0.2, 0.3].map(heroInvestBonus);
    expect(steps[1]! - steps[0]!).toBeGreaterThan(steps[2]! - steps[1]!);
    setFeature('leapfrog', false); // the uncapped path: only the diminishing returns bound it
    let c = withHero();
    for (let i = 0; i < 60; i += 1) c = trainHero({ ...c, gold: 1e15 }, hero.card);
    expect(heroPowerMult(c, hero.card)).toBeLessThan(1 + HEROES.investCap);
    setFeature('leapfrog', null);
  });
  it('leapfrog on (live since v0.36.1): training stops at the hero level cap, 10 + 5 a dungeon cleared', () => {
    setFeature('leapfrog', true);
    let c = withHero();
    expect(heroCapped(c, hero.card)).toBe(false);
    for (let i = 0; i < 60 && !heroCapped(c, hero.card); i += 1) c = trainHero({ ...c, gold: 1e15 }, hero.card);
    expect(heroCapped(c, hero.card)).toBe(true);
    expect(heroLevel(c, hero.card)).toBe(heroLevelCap(c));
    expect(() => trainHero({ ...c, gold: 1e15 }, hero.card)).toThrow(/Hero levels past \d+ open with the next dungeon cleared/);
    setFeature('leapfrog', null);
  });
});

describe('hero roster: on the ladder', () => {
  it("a trip's agent power includes the hero's level and gear", () => {
    let c = withHero();
    const before = ladderPowerOf(c, 0, hero.card);
    c = forgeHeroGear(trainHero(c, hero.card), weapon, 'legendary');
    c = equipHero(c, hero.card, 'weapon', heroGear(c)[0]!.uid);
    expect(ladderPowerOf(c, 0, hero.card)).toBeCloseTo(before * heroPowerMult(c, hero.card), 6);
    expect(beginVisit(c, hero, 0).siteVisit!.ladderPower).toBeCloseTo(ladderPowerOf(c, 0, hero.card), 6);
  });
  it('the roster survives a save; nothing works with the switch off', () => {
    let c = forgeHeroGear(trainHero(withHero(), hero.card), weapon, 'rare');
    c = equipHero(c, hero.card, 'weapon', heroGear(c)[0]!.uid);
    const back = decodeSave(encodeSave(c));
    expect(back.rivalLadder?.heroes).toEqual(c.rivalLadder?.heroes);
    expect(back.rivalLadder?.heroGear).toEqual(c.rivalLadder?.heroGear);
    // A corrupt record loads (the save keeps the shape only) and is repaired on every read.
    const bad = decodeSave(encodeSave({ ...c, rivalLadder: { ...c.rivalLadder!, heroes: { [hero.card]: { trained: -5 as number, gear: { weapon: 'no-such-uid' } } }, heroGear: [{ uid: 7 } as never] } }));
    expect(heroLevel(bad, hero.card)).toBe(0);
    expect(heroGear(bad)).toEqual([]);
    expect(heroPowerMult(bad, hero.card)).toBe(1);
    expect(decodeSave(encodeSave({ ...c, rivalLadder: { ...c.rivalLadder!, heroes: 'x' as never, heroGear: {} as never } })).rivalLadder?.heroes).toBeUndefined();
    setFeature('rivalLadder', false);
    expect(() => trainHero(c, hero.card)).toThrow(/opens with the rival ladder/);
  });
});
