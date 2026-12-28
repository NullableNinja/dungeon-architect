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
import { FEATURE_UNLOCKS, announceMark, baselineUnlocks, isEarned, isUnlocked, opensAtLabel, pendingAnnouncements, ruleMet, ruleOf, type FeatureId } from '../src/v04/engine/unlocks';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { nextTask } from '../src/v04/engine/nextTask';
import { buildingStep } from '../src/v04/engine/simulate';
import type { CompanyState } from '../src/v04/engine/company';
import type { DungeonState } from '../src/v04/engine/dungeon';
import { unlockSnapshot } from './h1-unlocks-snapshot';
import Q2 from './fixtures/building-levels-q2.json';
import { raidPot } from '../src/v04/engine/data05';
import { BUYOUT } from '../src/v04/engine/data07';
import { abbreviate } from '../src/v04/engine/format';

const NOW = Date.UTC(2026, 11, 27, 12), TODAY = '2026-12-27';
const price = (id: BuildingId, level: number) => buildingTrack(id).find(l => l.level === level)!.cost;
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

  it("the table is Q2's pot table row for row (tests/fixtures/building-levels-q2.json), and every row says what it opens", () => {
    const q2 = (Q2 as { levels: Record<string, Record<string, { clear: number; pots: number; min: number }>> }).levels;
    const key: Record<BuildingId, string> = { dungeons: 'dungeons', mixer: 'mixer', tavern: 'tavern', blacksmith: 'blacksmith', headoffice: 'headOffice', noticeboard: 'noticeBoard' };
    for (const id of BUILDING_IDS) for (const l of buildingTrack(id)) {
      const want = q2[key[id]]![String(l.level)]!;
      expect([l.requires.cleared, l.timerMs / 60_000], `${id} Lv ${l.level}`).toEqual([want.clear, want.min]);
      // Gold = pots × the first-raid pot of the dungeon after its requirement (the lead's ruling), read when asked.
      expect(l.cost, `${id} Lv ${l.level}`).toBe(Math.round(want.pots * raidPot(want.clear + 1, 1, false)));
    }
    const opens = (id: BuildingId) => buildingTrack(id).map(l => l.unlocks.join('+'));
    expect(opens('dungeons')).toEqual(['traps+board_shapes+incidents', 'stances+staffing_board', 'room_levels', 'remodel+divisions']);
    expect(opens('mixer')).toEqual(['temp_agency+merging', 'careers', 'contracts', '']);
    expect(opens('tavern')).toEqual(['site_visits', 'case_files', '', '']);
    expect(opens('blacksmith')).toEqual(['treasury+forge', '', '', 'item_audits']);
    expect(opens('headoffice')).toEqual(['red_tape+branch_offices', 'strategy_board', 'directors', 'buyout']);
    expect(opens('noticeboard')).toEqual(['board_meetings', '', '', '']);
    expect(buildingTrack('headoffice')[3]!.requires.cleared).toBe(BUYOUT.unlockDungeon); // "Clear (buyout dungeon)"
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
    const b2 = price('blacksmith', 2);
    expect(canUpgradeBuilding(at(1, b2 - 1), 'blacksmith', NOW)).toEqual({ ok: false, reason: 'gold', line: `Lv 2 costs ${abbreviate(b2)} gold` });
    expect(canUpgradeBuilding(at(1, b2), 'blacksmith', NOW)).toEqual({ ok: true });
    const busy = startBuildingUpgrade(at(3, 1e9, { dungeons: 2 }), 'dungeons', NOW);
    expect(canUpgradeBuilding(busy, 'mixer', NOW)).toMatchObject({ ok: false, reason: 'busy', line: 'Dungeons is expanding. One building at a time.' });
    // h1-037: the missing price or requirement outranks the one-at-a-time slot (Q2's GO-path guard reads the reason).
    expect(canUpgradeBuilding({ ...busy, gold: 0 }, 'mixer', NOW)).toMatchObject({ ok: false, reason: 'gold' });
    expect(canUpgradeBuilding(busy, 'tavern', NOW)).toMatchObject({ ok: false, reason: 'busy' });
    expect(canUpgradeBuilding({ ...busy, dungeons: busy.dungeons.map(d => ({ ...d, cleared: false })) }, 'mixer', NOW)).toMatchObject({ ok: false, reason: 'requires' });
    expect(canUpgradeBuilding(busy, 'dungeons', NOW)).toMatchObject({ ok: false, reason: 'busy', line: 'Dungeons is already expanding.' });
    expect(canUpgradeBuilding(at(9, 1e12, { tavern: 5 }), 'tavern', NOW)).toMatchObject({ ok: false, reason: 'max' });
    expect(nextBuildingLevel(at(0, 0, { tavern: 5 }), 'tavern')).toBeNull();
    expect(() => startBuildingUpgrade(at(0, 1e9), 'blacksmith', NOW)).toThrow('needs Dungeon 1');
    // The buyout dungeon: Head Office Lv 5 needs Dungeon 5 (BUYOUT.unlockDungeon); a buyout counts as having seen it.
    expect(canUpgradeBuilding(at(4, 1e12, { headoffice: 4 }), 'headoffice', NOW)).toMatchObject({ reason: 'requires' });
    expect(canUpgradeBuilding({ ...at(0, 1e12, { headoffice: 4 }), buyouts: 1 }, 'headoffice', NOW)).toEqual({ ok: true });
  });
  it('an instant level pays and finishes at once; a timed one finishes on the tick, not before', () => {
    const c = at(1, price('blacksmith', 2) + 100);
    const done = startBuildingUpgrade(c, 'blacksmith', NOW);
    expect(done.gold).toBe(100);
    expect(buildingLevel(done, 'blacksmith')).toBe(2);
    expect(buildingUpgrading(done, 'blacksmith')).toBeNull();

    const t = startBuildingUpgrade(at(3, price('mixer', 3) + 10, { mixer: 2 }), 'mixer', NOW);
    expect(t.gold).toBe(10);
    expect(buildingLevel(t, 'mixer')).toBe(2);
    const ms = buildingTrack('mixer').find(l => l.level === 3)!.timerMs; // Q2's table (5 min at Q2-082)
    expect(ms).toBeGreaterThan(0);
    expect(buildingUpgrading(t, 'mixer')).toEqual({ to: 3, doneAt: NOW + ms });
    expect(finishBuildingUpgrades(t, NOW + ms - 1)).toBe(t);
    const fin = finishBuildingUpgrades(t, NOW + ms);
    expect(buildingLevel(fin, 'mixer')).toBe(3);
    expect(buildingUpgrading(fin, 'mixer')).toBeNull();
    expect(finishBuildingUpgrades(fin, NOW + 1e9)).toBe(fin);
  });
  it('Finish now: one gem per started 5 minutes left', () => {
    const t = startBuildingUpgrade(at(4, 1e12, { tavern: 2 }), 'tavern', NOW); // Tavern Lv 3: 10 min
    expect(buildingSkipCost(t, 'tavern', NOW)).toBe(2);
    expect(buildingSkipCost(t, 'tavern', NOW + 5 * 60_000 + 1)).toBe(1);
    expect(buildingSkipCost(t, 'dungeons', NOW)).toBe(0);
    expect(() => finishBuildingNow({ ...t, gems: 1 }, 'tavern', NOW)).toThrow('2 gems');
    const now = finishBuildingNow({ ...t, gems: 5 }, 'tavern', NOW);
    expect(now.gems).toBe(3);
    expect(buildingLevel(now, 'tavern')).toBe(3);
  });
  it('the Town card line: next unlock and cost, the missing requirement, the timer, the top', () => {
    expect(buildingCardLine(at(3, 0, { mixer: 2 }), 'mixer', NOW)).toBe(`Lv 2 → Lv 3 opens Rare recruits and Careers · ${abbreviate(price('mixer', 3))} gold`); // h1-049: BL2's line
    expect(buildingCardLine(at(2, 0, { mixer: 2 }), 'mixer', NOW)).toBe('Lv 2 · Lv 3 needs Dungeon 3 cleared');
    const t = startBuildingUpgrade(at(4, 1e12, { tavern: 2 }), 'tavern', NOW);
    expect(buildingCardLine(t, 'tavern', NOW)).toBe('Lv 2 → Lv 3 · 10 min left');
    const h = startBuildingUpgrade(at(8, 1e15, { tavern: 4 }), 'tavern', NOW);
    expect(buildingCardLine(h, 'tavern', NOW)).toBe('Lv 4 → Lv 5 · 1 h 30 min left');
    expect(buildingCardLine(at(0, 0, { tavern: 5 }), 'tavern', NOW)).toBe('Lv 5 · top level');
  });
  it('a finished level fires the "New department opened" memo for each feature it opened', () => {
    const c = baselineUnlocks(at(1, 1e6, { dungeons: 2 }));
    expect(pendingAnnouncements(c)).not.toContain('treasury');
    const after = startBuildingUpgrade(c, 'blacksmith', NOW);
    expect(pendingAnnouncements(after)).toEqual(expect.arrayContaining<FeatureId>(['treasury', 'forge']));
  });
  it('save repair keeps a good slice, clamps levels, keeps one upgrade, and absent stays absent', () => {
    const c = startBuildingUpgrade(at(3, 1e6, { mixer: 2 }), 'mixer', NOW);
    expect(decodeSave(encodeSave(c))!.buildings).toEqual(c.buildings);
    const { buildings: _b, ...old } = c;
    expect(decodeSave(encodeSave(old as CompanyState))!.buildings).toBeDefined(); // h1-039: grandfathered, not left absent
    setFeature('buildingLevels', false);
    expect(decodeSave(encodeSave(old as CompanyState))!.buildings).toBeUndefined(); // the switch off: absent stays absent
    setFeature('buildingLevels', true);
    expect(repairBuildings({ mixer: { level: 9 }, tavern: { level: 'x' }, nope: { level: 3 } })).toEqual({ mixer: { level: 5 }, tavern: { level: 1 } });
    expect(repairBuildings({ mixer: { level: 2, upgrading: { to: 3, doneAt: 5 } }, tavern: { level: 1, upgrading: { to: 2, doneAt: 5 } } }))
      .toEqual({ mixer: { level: 2, upgrading: { to: 3, doneAt: 5 } }, tavern: { level: 1 } });
    expect(repairBuildings({ mixer: { level: 2, upgrading: { to: 4, doneAt: 5 } } })).toEqual({ mixer: { level: 2 } });
    expect(repairBuildings(null)).toBeUndefined();
  });

  describe('GO', () => {
    it('offers "Expand the <building> → Lv N: <unlock>" when affordable and the requirement is met; one tap does it', () => {
      const c = at(1, price('blacksmith', 2) + 50, { dungeons: 2 });
      const t = nextTask(c, NOW, TODAY, 12).find(x => x.id === 'expand:blacksmith')!;
      expect(t, nextTask(c, NOW, TODAY, 12).map(x => x.id).join(', ')).toBeTruthy();
      expect(t.title).toBe('Expand the Blacksmith → Lv 2: Furnace Annex'); // h1-049: the level's BL2 name
      expect(t.why).toBe('Opens Treasury and The Forge.');
      expect(t.tier).toBe('upgrade');
      expect(t.sub).toBe(`${abbreviate(price('blacksmith', 2))} gold`);
      expect(t.go).toEqual({ apply: true });
      const after = t.apply!(c);
      expect(buildingLevel(after, 'blacksmith')).toBe(2);
      expect(nextTask(after, NOW, TODAY, 12).some(x => x.id.startsWith('expand:'))).toBe(false); // 50 gold left: nothing affordable
      const timed = nextTask(at(3, 1e12, { dungeons: 2, mixer: 2, blacksmith: 2, headoffice: 2, tavern: 2, noticeboard: 2 }), NOW, TODAY, 12).find(x => x.id.startsWith('expand:'))!;
      expect(timed.sub).toBe(`${abbreviate(timed.id === 'expand:dungeons' ? price('dungeons', 3) : price(timed.id.slice(7) as BuildingId, 3))} gold · ${buildingTrack(timed.id.slice(7) as BuildingId).find(l => l.level === 3)!.timerMs / 60_000} min`);
    });
    it('the cheapest ready building; not offered when unaffordable, unmet, busy, or mid-raid', () => {
      // Dungeons and Blacksmith Lv 2 cost the same at Clear 1: a tie goes to the building listed first.
      expect(nextTask(at(1, 1e6), NOW, TODAY, 12).find(x => x.id.startsWith('expand:'))!.id).toBe('expand:dungeons');
      expect(nextTask(at(2, 1e6, { dungeons: 2, blacksmith: 2 }), NOW, TODAY, 12).find(x => x.id.startsWith('expand:'))!.id).toBe('expand:mixer');
      expect(nextTask(at(1, price('blacksmith', 2) - 1), NOW, TODAY, 12).some(x => x.id.startsWith('expand:'))).toBe(false);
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
    const c = buildingStep(at(1, 1e6, { dungeons: 2 }), NOW, (k, a) => { if (k === 'build') spent += a; });
    expect(buildingLevel(c, 'blacksmith')).toBe(2);
    expect(spent).toBe(price('blacksmith', 2));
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

// H1 h1-039 (the lead's ruling): a save from before the switch keeps every department it opened.
describe('grandfathering: a save with no buildings slice', () => {
  const GOLDEN = ['0.5h', '1h', '3h', '8h', '20h', 'v022-40h', 'state-buyout', 'state-division', 'state-item-audit', 'state-director'];
  const raw = (f: string) => readFileSync(`tests/fixtures/saves/${f}.json`, 'utf8');
  const openWith = (on: boolean, f: string) => {
    setFeature('buildingLevels', on);
    try { const c = decodeSave(raw(f))!; return { c, open: FEATURE_UNLOCKS.filter(x => isEarned(c, x.id)).map(x => x.id) }; } finally { setFeature('buildingLevels', null); }
  };
  it('the golden saves keep every department they had open; the only additions share a level with one that was open', () => {
    // A level opens its departments together, and the old schedule opened some of them at different moments (Mixer Lv 2:
    // Mergers at three of a kind, Trial shifts at the Dungeon 3 clear). So the lowest level that keeps one open can
    // open its partner too. Nothing ever closes.
    const expected: Record<string, string[]> = { '0.5h': ['temp_agency'], '1h': ['temp_agency'], '3h': ['temp_agency', 'stances', 'site_visits'], '8h': ['divisions'], 'state-item-audit': ['temp_agency'], 'state-director': ['temp_agency'] };
    for (const f of GOLDEN) {
      const off = openWith(false, f), on = openWith(true, f);
      expect(off.c.buildings, f).toBeUndefined(); // switch off: nothing is written
      expect(on.c.buildings, f).toBeDefined();
      expect(off.open.filter(x => !on.open.includes(x)), `${f}: closed`).toEqual([]);
      const extra = on.open.filter(x => !off.open.includes(x));
      expect(extra, f).toEqual(expected[f] ?? []);
      for (const x of extra) {
        const b = BUILDING_RULES.get(x)!;
        // Its building stands at a level that an open department needed (that level, or a higher one, which includes it).
        const lifts = [...BUILDING_RULES].filter(([id, r]) => id !== x && r.building === b.building && r.level >= b.level).map(([id]) => id);
        expect(lifts.some(p => off.open.includes(p)), `${f} ${x}: opened with a department that was open`).toBe(true);
      }
    }
  });
  it('each building gets the lowest such level: one lower would leave a department the old schedule opened below its level', () => {
    // A department open only because it was used stays open at any level (isEarned's grandfathering), so the level is
    // set by what the old schedule opened: its rule met, or its memo read.
    setFeature('buildingLevels', true);
    try {
      for (const f of GOLDEN) {
        const c = decodeSave(raw(f))!;
        for (const id of BUILDING_IDS) {
          const lv = buildingLevel(c, id);
          if (lv === 1) continue;
          const needs = FEATURE_UNLOCKS.filter(x => { const r = BUILDING_RULES.get(x.id); return r?.building === id && r.level === lv && (ruleMet(c, x.rule) || (c.seen ?? []).includes(announceMark(x.id))); });
          expect(needs.length, `${f} ${id} Lv ${lv}`).toBeGreaterThan(0);
        }
      }
      // The 20 h save is well along: it is not left at Lv 1, and its Forge and Treasury stay open.
      const c20 = decodeSave(raw('20h'))!;
      expect(buildingLevel(c20, 'blacksmith')).toBeGreaterThanOrEqual(2);
      expect(buildingLevel(c20, 'mixer')).toBeGreaterThanOrEqual(4); // its recruit tiers (an extra) stay with it
      expect(isEarned(c20, 'forge') && isEarned(c20, 'treasury')).toBe(true);
    } finally { setFeature('buildingLevels', null); }
  });
  it('a new company is Lv 1 everywhere, and a saved slice is kept as it is (never re-grandfathered)', () => {
    setFeature('buildingLevels', true);
    try {
      const fresh = newPlayerCompany('h1-039', 0);
      expect(BUILDING_IDS.map(id => buildingLevel(fresh, id))).toEqual([1, 1, 1, 1, 1, 1]);
      expect(decodeSave(encodeSave(fresh))!.buildings).toEqual(fresh.buildings);
      const mine = { ...decodeSave(raw('20h'))!, buildings: Object.fromEntries(BUILDING_IDS.map(id => [id, { level: 1 }])) };
      expect(BUILDING_IDS.map(id => buildingLevel(decodeSave(encodeSave(mine))!, id))).toEqual([1, 1, 1, 1, 1, 1]);
      // A brand-new company saved without the slice (created with the switch off) has nothing to keep: Lv 1.
      setFeature('buildingLevels', false);
      const bare = newPlayerCompany('h1-039b', 0);
      setFeature('buildingLevels', true);
      expect(BUILDING_IDS.map(id => buildingLevel(decodeSave(encodeSave(bare))!, id))).toEqual([1, 1, 1, 1, 1, 1]);
    } finally { setFeature('buildingLevels', null); }
  });
});

// H1 h1-049 (BL2 copy, Tommy approved; the lead's text in docs/proposals/bl2-copy.md on claude/v1-a1 c5872b52).
describe('building-level copy (BL2)', () => {
  beforeEach(() => setFeature('buildingLevels', true));
  afterEach(() => setFeature('buildingLevels', null));
  const LIMITS = { title: 24, opens: 64, flavour: 72, done: 110 };
  it('all 24 levels carry a title, an "Opens …" line, a flavour line and a done memo, within the length limits', () => {
    let n = 0;
    for (const id of BUILDING_IDS) for (const l of buildingTrack(id)) {
      n += 1;
      for (const k of ['title', 'opens', 'flavour', 'done'] as const) {
        expect(l[k], `${id} Lv ${l.level} ${k}`).toBeTruthy();
        expect(l[k].length, `${id} Lv ${l.level} ${k}: "${l[k]}"`).toBeLessThanOrEqual(LIMITS[k]);
        expect(l[k], `${id} Lv ${l.level} ${k}`).toBe(l[k].trim());
      }
      expect(l.opens, `${id} Lv ${l.level}`).toMatch(/^Opens /);
      expect(l.flavour, `${id} Lv ${l.level}`).toMatch(/[.!?]$/);
      expect(l.done, `${id} Lv ${l.level}`).toMatch(/[.!?]$/);
    }
    expect(n).toBe(24);
  });
  it('verbatim from the source, with the lead\'s two edits to Notice Board Lv 3', () => {
    const lv = (id: BuildingId, level: number) => buildingTrack(id).find(l => l.level === level)!;
    expect(lv('mixer', 3)).toMatchObject({ title: 'Talent Agency', opens: 'Opens Rare recruits and Careers', flavour: 'We expanded the search. The benefits are still under review.', done: 'Rare recruits can now appear. Eligible monsters can choose a career.' });
    expect(lv('headoffice', 4).title).toBe("Directors' Chamber");
    expect(lv('noticeboard', 3)).toMatchObject({ title: 'Events Desk', opens: 'Opens Live events', done: 'The Notice Board can now post live events.' });
    expect(lv('noticeboard', 3).opens).not.toMatch(/when enabled/);
  });
  it('the "New department opened" memo says the level\'s done memo with the switch on, the department\'s line with it off', async () => {
    const { unlockLine, featureUnlock } = await import('../src/v04/engine/unlocks');
    expect(unlockLine('careers')).toBe('Rare recruits can now appear. Eligible monsters can choose a career.');
    expect(unlockLine('forge')).toBe('The Treasury and The Forge are open. Claim chests and upgrade your gear.');
    expect(unlockLine('town')).toBe(featureUnlock('town').line); // no building level opens the Town
    setFeature('buildingLevels', false);
    expect(unlockLine('careers')).toBe(featureUnlock('careers').line);
  });
  it('levels completed between two states, with their copy (for a level that opens no department: Rare recruits, gear tiers…)', async () => {
    const { levelsCompleted } = await import('../src/v04/engine/buildings');
    const before = at(3, 1e9, { mixer: 4, blacksmith: 2 }), after = at(3, 1e9, { mixer: 5, blacksmith: 3 });
    expect(levelsCompleted(before, after)).toEqual([
      { building: 'mixer', level: 5, title: 'Succession Office', done: 'Mergers can now produce Legendary monsters.', opensDepartment: false },
      { building: 'blacksmith', level: 3, title: 'Locked Toolroom', done: 'Treasury chests can now contain tier 3 gear.', opensDepartment: false },
    ]);
    expect(levelsCompleted(after, after)).toEqual([]);
  });
});

