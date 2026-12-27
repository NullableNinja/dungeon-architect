// H1 (20261227-claude-h1-035, docs/92, Tommy 2026-12-27): building levels drive unlocks. Every rule in the doc, the
// GO task and the memo, and the switch-off proof: with `buildingLevels` off the rollout reads exactly as it did before
// (tests/fixtures/h1-unlocks-off.json was taken from the pre-change code on every golden save).
// @ts-ignore -- Node built-ins for the fixtures; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FEATURES, setFeature, type FeatureId as SwitchId } from '../src/v04/engine/features';
import {
  BUILDING_IDS, BUILDING_NAME, BUILDING_RULES, MAX_BUILDING_LEVEL, bestExpansion, buildingCardLine, buildingExtra, buildingLevel, buildingSkipCost,
  buildingTrack, buildingUpgrading, canUpgradeBuilding, finishBuildingNow, finishBuildingUpgrades, heroRosterBonus, ladderClassesOpen,
  nextBuildingLevel, repairBuildings, startBuildingUpgrade, type BuildingId,
} from '../src/v04/engine/buildings';
import { FEATURE_UNLOCKS, baselineUnlocks, isEarned, isUnlocked, opensAtLabel, pendingAnnouncements, ruleOf, type FeatureId } from '../src/v04/engine/unlocks';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { nextTask } from '../src/v04/engine/nextTask';
import { buildingStep } from '../src/v04/engine/simulate';
import type { CompanyState } from '../src/v04/engine/company';
import type { DungeonState } from '../src/v04/engine/dungeon';
import { unlockSnapshot } from './h1-unlocks-snapshot';

const NOW = Date.UTC(2026, 11, 27, 12), TODAY = '2026-12-27';
const load = (f: string) => decodeSave(readFileSync(`tests/fixtures/saves/${f}.json`, 'utf8'))!;
/** A company whose deepest Head Office clear is `n`, with `gold`, and the slice at Lv 1 (or `levels`). */
function at(n: number, gold: number, levels: Partial<Record<BuildingId, number>> = {}): CompanyState {
  const c = newPlayerCompany('h1-035', 0);
  const dungeons: DungeonState[] = Array.from({ length: Math.max(1, n + 1) }, (_, i) => ({ ...c.dungeons[0]!, n: i + 1, cleared: i < n }));
  return { ...c, gold, dungeons, buildings: Object.fromEntries(BUILDING_IDS.map(id => [id, { level: levels[id] ?? 1 }])) };
}

describe('switch off: nothing changes', () => {
  // The snapshot was taken with every switch at its test default (off); pin them all off so a switch the lead turns on
  // live (v0.36.1's demo set) cannot move it.
  const ALL = Object.keys(FEATURES) as SwitchId[];
  beforeEach(() => { for (const id of ALL) setFeature(id, false); });
  afterEach(() => { for (const id of ALL) setFeature(id, null); });
  it('the rollout on every golden save matches the pre-change code byte for byte', () => {
    const want = readFileSync('tests/fixtures/h1-unlocks-off.json', 'utf8');
    expect(JSON.stringify(unlockSnapshot()) + '\n').toBe(want);
  });
  it('no slice on a new company, no GO task, no rule change, and the tick is the identity', () => {
    const c = newPlayerCompany('h1-035', 0);
    expect(c.buildings).toBeUndefined();
    for (const f of FEATURE_UNLOCKS) expect(ruleOf(f.id)).toBe(f.rule);
    const s = at(3, 1e9);
    expect(canUpgradeBuilding(s, 'mixer', NOW)).toMatchObject({ ok: false, reason: 'off' });
    expect(bestExpansion(s, NOW)).toBeNull();
    expect(nextTask(s, NOW, TODAY, 12).some(t => t.id.startsWith('expand:'))).toBe(false);
    expect(finishBuildingUpgrades(c, NOW)).toBe(c);
    expect(buildingStep(s, NOW)).toBe(s);
    expect(ladderClassesOpen(s)).toBe(10);
    expect(heroRosterBonus(s)).toBe(0);
    expect(buildingExtra(s, 'rare_recruits')).toBe(true);
  });
});

describe('switch on', () => {
  beforeEach(() => setFeature('buildingLevels', true));
  afterEach(() => setFeature('buildingLevels', null));

  it('the table is docs/92 row for row (cost, requirement, timer, what opens)', () => {
    const row = (id: BuildingId) => buildingTrack(id).map(l => [l.level, l.unlocks.join('+'), l.cost, l.requires.cleared, l.timerMs / 60_000]);
    expect(row('dungeons')).toEqual([[2, 'traps+board_shapes+incidents', 500, 1, 0], [3, 'stances+staffing_board', 60_000, 3, 15], [4, 'room_levels', 2.5e6, 4, 60], [5, 'remodel+divisions', 120e6, 5, 240]]);
    expect(row('mixer')).toEqual([[2, 'temp_agency+merging', 8000, 2, 0], [3, 'careers', 90_000, 3, 15], [4, 'contracts', 3e6, 4, 60], [5, '', 400e6, 6, 240]]);
    expect(row('tavern')).toEqual([[2, 'site_visits', 50_000, 3, 15], [3, 'case_files', 2e6, 4, 60], [4, '', 300e6, 6, 120], [5, '', 20e9, 8, 240]]);
    expect(row('blacksmith')).toEqual([[2, 'treasury+forge', 400, 1, 0], [3, '', 70_000, 3, 15], [4, '', 80e6, 5, 60], [5, 'item_audits', 5e9, 7, 240]]);
    expect(row('headoffice')).toEqual([[2, 'red_tape+branch_offices', 10_000, 2, 0], [3, 'strategy_board', 80_000, 3, 15], [4, 'directors', 3e6, 4, 60], [5, 'buyout', 150e6, 5, 240]]);
    expect(row('noticeboard')).toEqual([[2, 'board_meetings', 40_000, 3, 0], [3, '', 1.5e6, 4, 15], [4, '', 60e6, 5, 60], [5, '', 3e9, 7, 120]]);
    expect(BUILDING_IDS.every(id => buildingTrack(id).length === MAX_BUILDING_LEVEL - 1)).toBe(true);
    expect(BUILDING_NAME.mixer).toBe('Monster Mixer');
  });
  it('the extras: recruit tiers on Mixer levels, ladder classes and roster on Tavern levels, gear tiers on the Blacksmith', () => {
    expect(buildingExtra(at(0, 0), 'rare_recruits')).toBe(false);
    expect(buildingExtra(at(0, 0, { mixer: 3 }), 'rare_recruits')).toBe(true);
    expect(buildingExtra(at(0, 0, { mixer: 3 }), 'epic_recruits')).toBe(false);
    expect(buildingExtra(at(0, 0, { mixer: 4 }), 'epic_recruits')).toBe(true);
    expect(buildingExtra(at(0, 0, { mixer: 5 }), 'legendary_merging')).toBe(true);
    expect([1, 2, 3, 4, 5].map(l => ladderClassesOpen(at(0, 0, { tavern: l })))).toEqual([0, 2, 5, 8, 10]);
    expect([1, 2, 3, 4, 5].map(l => heroRosterBonus(at(0, 0, { tavern: l })))).toEqual([0, 0, 2, 4, 4]);
    expect(buildingExtra(at(0, 0, { blacksmith: 3 }), 'gear_tier_3')).toBe(true);
    expect(buildingExtra(at(0, 0, { blacksmith: 3 }), 'gear_tier_4')).toBe(false);
    expect(buildingExtra(at(0, 0, { noticeboard: 3 }), 'live_events')).toBe(true);
  });
  it('a new company starts every building at Lv 1; an absent slice reads as Lv 1', () => {
    const c = newPlayerCompany('h1-035', 0);
    expect(c.buildings).toEqual(Object.fromEntries(BUILDING_IDS.map(id => [id, { level: 1 }])));
    const { buildings: _b, ...old } = c;
    expect(BUILDING_IDS.map(id => buildingLevel(old as CompanyState, id))).toEqual([1, 1, 1, 1, 1, 1]);
  });
  it('every table feature opens at its building level and the old rule is ignored; the rest keep their rule', () => {
    for (const f of FEATURE_UNLOCKS) {
      const b = BUILDING_RULES.get(f.id);
      if (!b) { expect(ruleOf(f.id)).toBe(f.rule); continue; }
      expect(ruleOf(f.id)).toEqual({ kind: 'building', building: b.building, level: b.level });
    }
    // Ignored: Dungeon 5 cleared opens nothing at Lv 1, and the right level opens it with nothing cleared.
    const deep = at(5, 0);
    expect(isEarned(deep, 'traps')).toBe(false);
    expect(isEarned(deep, 'careers')).toBe(false);
    expect(isEarned(at(0, 0, { dungeons: 2 }), 'traps')).toBe(true);
    expect(isEarned(at(0, 0, { mixer: 3 }), 'careers')).toBe(true);
    expect(isEarned(at(0, 0, { mixer: 2 }), 'careers')).toBe(false);
    // Head Office Lv 1 carries the Daily Briefing; always-open ones stay open; the Town keeps its old rule.
    expect(isEarned(at(0, 0), 'daily_briefing')).toBe(true);
    expect(isEarned(at(0, 0), 'raids')).toBe(true);
    expect(ruleOf('town')).toEqual(FEATURE_UNLOCKS.find(f => f.id === 'town')!.rule);
    expect(opensAtLabel('careers')).toBe('Opens at Monster Mixer Lv 3');
    expect(isUnlocked(at(0, 0, { headoffice: 5 }), 'buyout')).toBe(true);
  });
  it('every department in the table appears exactly once, and every one of its ids is a real feature', () => {
    const ids = BUILDING_IDS.flatMap(id => buildingTrack(id).flatMap(l => l.unlocks));
    expect(new Set(ids).size).toBe(ids.length);
    const all = new Set<string>(FEATURE_UNLOCKS.map(f => f.id));
    for (const id of ids) expect(all.has(id)).toBe(true);
  });

  it('canUpgradeBuilding: requirement, gold, one at a time, top level', () => {
    expect(canUpgradeBuilding(at(0, 1e9), 'blacksmith', NOW)).toEqual({ ok: false, reason: 'requires', line: 'Lv 2 needs Dungeon 1 cleared' });
    expect(canUpgradeBuilding(at(1, 399), 'blacksmith', NOW)).toEqual({ ok: false, reason: 'gold', line: 'Lv 2 costs 400 gold' });
    expect(canUpgradeBuilding(at(1, 400), 'blacksmith', NOW)).toEqual({ ok: true });
    const busy = startBuildingUpgrade(at(3, 1e9, { dungeons: 2 }), 'dungeons', NOW);
    expect(canUpgradeBuilding(busy, 'mixer', NOW)).toMatchObject({ ok: false, reason: 'busy', line: 'Dungeons is expanding. One building at a time.' });
    expect(canUpgradeBuilding(at(9, 1e12, { tavern: 5 }), 'tavern', NOW)).toMatchObject({ ok: false, reason: 'max' });
    expect(nextBuildingLevel(at(0, 0, { tavern: 5 }), 'tavern')).toBeNull();
    expect(() => startBuildingUpgrade(at(0, 1e9), 'blacksmith', NOW)).toThrow('needs Dungeon 1');
    // The buyout dungeon: Head Office Lv 5 needs Dungeon 5 (BUYOUT.unlockDungeon); a buyout counts as having seen it.
    expect(canUpgradeBuilding(at(4, 1e12, { headoffice: 4 }), 'headoffice', NOW)).toMatchObject({ reason: 'requires' });
    expect(canUpgradeBuilding({ ...at(0, 1e12, { headoffice: 4 }), buyouts: 1 }, 'headoffice', NOW)).toEqual({ ok: true });
  });
  it('an instant level pays and finishes at once; a timed one finishes on the tick, not before', () => {
    const c = at(1, 1000);
    const done = startBuildingUpgrade(c, 'blacksmith', NOW);
    expect(done.gold).toBe(600);
    expect(buildingLevel(done, 'blacksmith')).toBe(2);
    expect(buildingUpgrading(done, 'blacksmith')).toBeNull();

    const t = startBuildingUpgrade(at(3, 100_000, { mixer: 2 }), 'mixer', NOW);
    expect(t.gold).toBe(10_000);
    expect(buildingLevel(t, 'mixer')).toBe(2);
    expect(buildingUpgrading(t, 'mixer')).toEqual({ to: 3, doneAt: NOW + 15 * 60_000 });
    expect(finishBuildingUpgrades(t, NOW + 15 * 60_000 - 1)).toBe(t);
    const fin = finishBuildingUpgrades(t, NOW + 15 * 60_000);
    expect(buildingLevel(fin, 'mixer')).toBe(3);
    expect(buildingUpgrading(fin, 'mixer')).toBeNull();
    expect(finishBuildingUpgrades(fin, NOW + 1e9)).toBe(fin);
  });
  it('Finish now: one gem per started 5 minutes left', () => {
    const t = startBuildingUpgrade(at(3, 1e6, { mixer: 2 }), 'mixer', NOW);
    expect(buildingSkipCost(t, 'mixer', NOW)).toBe(3);
    expect(buildingSkipCost(t, 'mixer', NOW + 10 * 60_000 + 1)).toBe(1);
    expect(buildingSkipCost(t, 'dungeons', NOW)).toBe(0);
    expect(() => finishBuildingNow({ ...t, gems: 2 }, 'mixer', NOW)).toThrow('3 gems');
    const now = finishBuildingNow({ ...t, gems: 5 }, 'mixer', NOW);
    expect(now.gems).toBe(2);
    expect(buildingLevel(now, 'mixer')).toBe(3);
  });
  it('the Town card line: next unlock and cost, the missing requirement, the timer, the top', () => {
    expect(buildingCardLine(at(3, 0, { mixer: 2 }), 'mixer', NOW)).toBe('Lv 2 → Lv 3 opens Rare recruits, Careers · 90.0K gold');
    expect(buildingCardLine(at(2, 0, { mixer: 2 }), 'mixer', NOW)).toBe('Lv 2 · Lv 3 needs Dungeon 3 cleared');
    const t = startBuildingUpgrade(at(4, 1e7, { tavern: 2 }), 'tavern', NOW);
    expect(buildingCardLine(t, 'tavern', NOW)).toBe('Lv 2 → Lv 3 · 1 h left');
    expect(buildingCardLine(at(0, 0, { tavern: 5 }), 'tavern', NOW)).toBe('Lv 5 · top level');
  });
  it('a finished level fires the "New department opened" memo for each feature it opened', () => {
    const c = baselineUnlocks(at(1, 1000));
    expect(pendingAnnouncements(c)).not.toContain('treasury');
    const after = startBuildingUpgrade(c, 'blacksmith', NOW);
    expect(pendingAnnouncements(after)).toEqual(expect.arrayContaining<FeatureId>(['treasury', 'forge']));
  });
  it('save repair keeps a good slice, clamps levels, keeps one upgrade, and absent stays absent', () => {
    const c = startBuildingUpgrade(at(3, 1e6, { mixer: 2 }), 'mixer', NOW);
    expect(decodeSave(encodeSave(c))!.buildings).toEqual(c.buildings);
    const { buildings: _b, ...old } = c;
    expect(decodeSave(encodeSave(old as CompanyState))!.buildings).toBeUndefined();
    expect(repairBuildings({ mixer: { level: 9 }, tavern: { level: 'x' }, nope: { level: 3 } })).toEqual({ mixer: { level: 5 }, tavern: { level: 1 } });
    expect(repairBuildings({ mixer: { level: 2, upgrading: { to: 3, doneAt: 5 } }, tavern: { level: 1, upgrading: { to: 2, doneAt: 5 } } }))
      .toEqual({ mixer: { level: 2, upgrading: { to: 3, doneAt: 5 } }, tavern: { level: 1 } });
    expect(repairBuildings({ mixer: { level: 2, upgrading: { to: 4, doneAt: 5 } } })).toEqual({ mixer: { level: 2 } });
    expect(repairBuildings(null)).toBeUndefined();
  });

  describe('GO', () => {
    it('offers "Expand the <building> → Lv N: <unlock>" when affordable and the requirement is met; one tap does it', () => {
      const c = at(1, 450);
      const t = nextTask(c, NOW, TODAY, 12).find(x => x.id === 'expand:blacksmith')!;
      expect(t, nextTask(c, NOW, TODAY, 12).map(x => x.id).join(', ')).toBeTruthy();
      expect(t.title).toBe('Expand the Blacksmith → Lv 2: Treasury, The Forge');
      expect(t.tier).toBe('upgrade');
      expect(t.sub).toBe('400 gold');
      expect(t.go).toEqual({ apply: true });
      const after = t.apply!(c);
      expect(buildingLevel(after, 'blacksmith')).toBe(2);
      expect(nextTask(after, NOW, TODAY, 12).some(x => x.id.startsWith('expand:'))).toBe(false); // 50 gold left: nothing affordable
    });
    it('the cheapest ready building; not offered when unaffordable, unmet, busy, or mid-raid', () => {
      expect(nextTask(at(1, 1e4), NOW, TODAY, 12).find(x => x.id.startsWith('expand:'))!.id).toBe('expand:blacksmith'); // 400 < 500
      expect(nextTask(at(1, 399), NOW, TODAY, 12).some(x => x.id.startsWith('expand:'))).toBe(false);
      expect(nextTask(at(0, 1e9), NOW, TODAY, 12).some(x => x.id.startsWith('expand:'))).toBe(false);
      const busy = startBuildingUpgrade(at(3, 1e9, { mixer: 2 }), 'mixer', NOW);
      expect(nextTask(busy, NOW, TODAY, 12).some(x => x.id.startsWith('expand:'))).toBe(false);
      const raid = { ...load('raid-battle'), buildings: at(1, 0).buildings, gold: 1e6 };
      expect(nextTask(raid, NOW, TODAY, 12).some(x => x.id.startsWith('expand:'))).toBe(false);
    });
    it('ranks below resume, loss and Risky, and first among the upgrades (above free power)', () => {
      const c = { ...load('20h'), buildings: at(0, 0).buildings };
      const list = nextTask(c, NOW, TODAY, 12);
      const i = list.findIndex(x => x.id.startsWith('expand:'));
      expect(i, list.map(x => x.id).join(', ')).toBeGreaterThanOrEqual(0);
      const order = ['resume', 'loss', 'risky', 'claim', 'upgrade', 'raid'];
      expect(list.slice(0, i).every(x => order.indexOf(x.tier) < order.indexOf('upgrade'))).toBe(true);
      expect(list.slice(i + 1).every(x => x.tier !== 'upgrade' || !x.id.startsWith('expand:'))).toBe(true);
      expect(list.filter(x => x.tier === 'upgrade')[0]?.id).toBe(list[i]?.id);
    });
    it('a timer that ran out with no tick yet is a free claim: "Open the <building> Lv N"', () => {
      const t = startBuildingUpgrade(at(3, 1e6, { mixer: 2 }), 'mixer', NOW);
      const later = NOW + 16 * 60_000;
      const claim = nextTask(t, later, TODAY, 12).find(x => x.id === 'building-done:mixer')!;
      expect(claim).toMatchObject({ title: 'Open the Monster Mixer Lv 3', tier: 'claim', go: { apply: true } });
      expect(nextTask(t, NOW, TODAY, 12).some(x => x.id === 'building-done:mixer')).toBe(false);
    });
  });
  it('the simulated player finishes due levels and buys the cheapest ready one (booked as build)', () => {
    let spent = 0;
    const c = buildingStep(at(1, 1000), NOW, (k, a) => { if (k === 'build') spent += a; });
    expect(buildingLevel(c, 'blacksmith')).toBe(2);
    expect(spent).toBe(400);
  });
});

describe('the names the Expand section reads (K1)', () => {
  beforeEach(() => setFeature('buildingLevels', true));
  afterEach(() => setFeature('buildingLevels', null));
  it('buildingLevels is Lv 1..5; buildingUpgrade, finishUpgradeCost and finishBuildingUpgrade match their originals', async () => {
    const m = await import('../src/v04/engine/buildings');
    expect(m.buildingLevels('headoffice').map(l => l.level)).toEqual([1, 2, 3, 4, 5]);
    expect(m.buildingLevels('headoffice')[0]).toMatchObject({ unlocks: ['daily_briefing'], label: 'Rank, Daily Briefing', cost: 0 });
    expect(m.buildingLevels('mixer').slice(1)).toEqual(buildingTrack('mixer'));
    const t = startBuildingUpgrade(at(3, 1e6, { mixer: 2 }), 'mixer', NOW);
    expect(m.buildingUpgrade(t, 'mixer')).toEqual(buildingUpgrading(t, 'mixer'));
    expect(m.buildingUpgrade(t, 'tavern')).toBeUndefined();
    expect(m.finishUpgradeCost(t, 'mixer', NOW)).toBe(buildingSkipCost(t, 'mixer', NOW));
    expect(buildingLevel(m.finishBuildingUpgrade({ ...t, gems: 9 }, 'mixer', NOW), 'mixer')).toBe(3);
  });
});
