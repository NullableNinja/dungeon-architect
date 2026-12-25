// v0.8 tiered feature rollout (docs/35_FEATURE_ROLLOUT.md).
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import type { MonsterInstance } from '../src/v04/engine/types';
import {
  BASELINE_MARK, FEATURE_IDS, FEATURE_UNLOCKS, announceMark, announceUnlocks, baselineUnlocks, duplicateTrio, featureUnlock, isEarned, isUnlocked,
  mergeNudge, needsBaseline, newlyUnlocked, nextLocked, opensAtLabel, pendingAnnouncements, setShowAllFeatures, showAllFeatures, type FeatureId,
} from '../src/v04/engine/unlocks';
import { explainerDue } from '../src/v04/ui/help/seen';
import { HomeScreen } from '../src/v04/ui/HomeScreen';
import { CompanyScreen } from '../src/v04/ui/CompanyScreen';
import { GearScreen } from '../src/v04/ui/GearScreen';
import { GoalsStrip } from '../src/v04/ui/AwayGoals';
import { ManageDrawer } from '../src/v04/ui/ManageDrawer';
import { UnlockCard } from '../src/v04/ui/Unlocks';

const act = () => {};
const TODAY = '2026-12-23';
const TIERED = FEATURE_UNLOCKS.filter(f => f.rule.kind !== 'always').map(f => f.id);
const CORE = FEATURE_UNLOCKS.filter(f => f.rule.kind === 'always').map(f => f.id);
/** A company past the guided raid (so no tour hides anything). */
const fresh = (patch: Partial<CompanyState> = {}): CompanyState => {
  const c = newCompany('v08-unlocks');
  return { ...c, counters: { ...c.counters, raids: 2 }, seen: ['orientation', 'forks', 'cards'], ...patch };
};
/** Dungeons 1..deepest cleared, and the next one open. */
const cleared = (c: CompanyState, deepest: number): CompanyState => {
  const d = c.dungeons[0]!;
  return { ...c, dungeons: Array.from({ length: deepest + 1 }, (_, i) => ({ ...d, n: i + 1, cleared: i < deepest })) };
};
const open = (c: CompanyState) => FEATURE_IDS.filter(id => isUnlocked(c, id));
const clone = (m: MonsterInstance, uid: string, patch: Partial<MonsterInstance> = {}): MonsterInstance => ({ ...m, uid, ...patch });
const withGoblins = (c: CompanyState, n: number, patch: Partial<MonsterInstance> = {}): CompanyState => {
  const g = c.monsters.find(m => m.type === 'goblin_grunt')!;
  return { ...c, monsters: [...c.monsters.filter(m => m.type !== 'goblin_grunt'), ...Array.from({ length: n }, (_, i) => clone(g, `g:${i}`, patch))] };
};

describe('the schedule', () => {
  it('lists every feature exactly once, core loop first', () => {
    expect(FEATURE_UNLOCKS.map(f => f.id).sort()).toEqual([...FEATURE_IDS].sort());
    expect(new Set(FEATURE_UNLOCKS.map(f => f.id)).size).toBe(FEATURE_UNLOCKS.length);
    const firstTiered = FEATURE_UNLOCKS.findIndex(f => f.rule.kind !== 'always');
    expect(FEATURE_UNLOCKS.slice(0, firstTiered).every(f => f.rule.kind === 'always')).toBe(true);
    expect(FEATURE_UNLOCKS.slice(firstTiered).every(f => f.rule.kind !== 'always')).toBe(true);
  });
  // v0.10 R-011 (20261224-claude-v10-balance-001, Decision 12): no department waits for a buyout any more; mid-dungeon
  // `wins` rules sit between the clears around them.
  it('dungeon milestones never go backwards, and nothing waits for a buyout', () => {
    const at = (f: (typeof FEATURE_UNLOCKS)[number]) => (f.rule.kind === 'cleared' ? f.rule.dungeon : f.rule.kind === 'wins' ? f.rule.dungeon - 0.5 : null);
    const dungeons = FEATURE_UNLOCKS.filter(f => !f.explainOnly /* v1.0 B7: explain-only memos are kept last */).flatMap(f => { const n = at(f); return n === null ? [] : [n]; });
    expect(dungeons).toEqual([...dungeons].sort((a, b) => a - b));
    expect(FEATURE_UNLOCKS.some(f => f.rule.kind === 'buyouts')).toBe(false);
  });
  it('follows the approved tiers', () => {
    const at = (id: FeatureId) => featureUnlock(id).rule;
    expect(at('traps')).toEqual({ kind: 'cleared', dungeon: 1 });
    expect(at('treasury')).toEqual({ kind: 'cleared', dungeon: 1 });
    expect(at('forge')).toMatchObject({ kind: 'cleared', dungeon: 1 }); // v0.9 (docs/38): with the Treasury
    expect(at('careers')).toEqual({ kind: 'cleared', dungeon: 5 }); // v0.9 (docs/38): was the first buyout
    for (const id of ['temp_agency', 'strategy_board'] as const) expect(at(id)).toEqual({ kind: 'cleared', dungeon: 3 });
    // v0.10 R-011: the bundles are split (Contracts mid-D3, the Board mid-D4, room levels at the D4 clear, Remodel mid-D5).
    expect(at('contracts')).toEqual({ kind: 'wins', dungeon: 3, wins: 4 });
    expect(at('directors')).toEqual({ kind: 'wins', dungeon: 4, wins: 5 });
    expect(at('room_levels')).toEqual({ kind: 'cleared', dungeon: 4 });
    expect(at('remodel')).toEqual({ kind: 'wins', dungeon: 5, wins: 4 });
    expect(at('merging')).toEqual({ kind: 'duplicates', count: 3 });
    expect(at('buyout')).toEqual({ kind: 'cleared', dungeon: 5 });
    // v0.10 R-011 (Decision 12): the post-buyout departments open on the main track.
    expect(at('case_files')).toEqual({ kind: 'cleared', dungeon: 2 });
    expect(at('item_audits')).toEqual({ kind: 'item_level', level: 100 });
    expect(at('divisions')).toEqual({ kind: 'cleared', dungeon: 10 });
  });
  it('every tiered department has a one-line why-it-matters, without emoji', () => {
    for (const f of FEATURE_UNLOCKS) {
      expect(f.line.length).toBeGreaterThan(10);
      expect(f.line.length).toBeLessThanOrEqual(110);
      expect(/\p{Extended_Pictographic}/u.test(f.line + f.name)).toBe(false);
    }
  });
});

describe('isUnlocked', () => {
  it('a fresh company sees the core loop only', () => {
    expect(open(fresh())).toEqual(CORE);
    expect(open(newCompany('raw'))).toEqual(CORE);
  });
  it('opens departments as dungeons are cleared, in tiers', () => {
    expect(open(cleared(fresh(), 1))).toEqual([...CORE, 'traps', 'treasury', 'forge', 'incidents' /* v0.10 (docs/40) */, 'board_shapes' /* v1.0 B7: explain-only, last */]);
    expect(open(cleared(fresh(), 3))).toEqual(expect.arrayContaining(['temp_agency', 'strategy_board', 'contracts']));
    expect(open(cleared(fresh(), 3))).not.toContain('room_levels');
    expect(open(cleared(fresh(), 4))).toEqual(expect.arrayContaining(['room_levels', 'directors']));
    expect(open(cleared(fresh(), 4))).not.toContain('buyout');
    expect(open(cleared(fresh(), 5))).toContain('buyout');
    expect(open(cleared(fresh(), 4))).not.toContain('careers');
    expect(open(cleared(fresh(), 5))).toContain('careers');
  });
  it('the Forge also opens with the rank that opens the full Blacksmith, and the Briefing after 10 raids', () => {
    expect(isUnlocked(fresh({ rank: 3 }), 'forge')).toBe(true);
    expect(isUnlocked(fresh({ rank: 2 }), 'forge')).toBe(false);
    const c = fresh();
    expect(isUnlocked({ ...c, counters: { ...c.counters, raids: 9 } }, 'daily_briefing')).toBe(false);
    expect(isUnlocked({ ...c, counters: { ...c.counters, raids: 10 } }, 'daily_briefing')).toBe(true);
  });
  it('after a buyout (track reset to dungeon 1) everything stays open and the post-buyout tier opens', () => {
    const c = fresh({ buyouts: 1, shares: 3 });
    expect(open(c)).toEqual([...FEATURE_IDS]);
  });
});

describe('grandfathering: a save that used a department keeps it', () => {
  const c = fresh();
  const cases: [FeatureId, CompanyState][] = [
    ['treasury', { ...c, chestsOpened: 2 }],
    ['traps', { ...c, stats: { ...c.stats, upgrades: 1 } }],
    ['forge', { ...c, inventory: [{ uid: 'i:1', defId: 'x', rarity: 'rare', level: 7 }] }],
    ['strategy_board', { ...c, talents: { ...c.talents, operations: 1 } }],
    ['room_levels', { ...c, dungeons: [{ ...c.dungeons[0]!, tiles: c.dungeons[0]!.tiles.map(t => (t.kind === 'minion_room' ? { ...t, level: 4 } : t)) }] }],
    ['directors', { ...c, dungeons: [{ ...c.dungeons[0]!, director: 'basement' }], directors: [{ id: 'basement', level: 1, tenure: 0 }] }],
    ['merging', { ...c, stats: { ...c.stats, merges: 1 } }],
    ['careers', { ...c, monsters: c.monsters.map((m, i) => (i === 0 ? { ...m, career: 'x' } : m)) }],
    ['item_audits', { ...c, auditsRun: 1 }],
    ['case_files', { ...c, albumClaimed: ['knight'] }],
    ['contracts', { ...c, contractPity: 1 }],
    ['buyout', { ...c, shares: 2 }],
  ];
  for (const [id, used] of cases) it(`${id}`, () => {
    expect(isUnlocked(c, id)).toBe(false);
    expect(isUnlocked(used, id)).toBe(true);
  });
  it('reading a department’s explainer counts as use', () => {
    expect(isUnlocked(fresh({ seen: ['orientation', 'blacksmith', 'ranked_monsters', 'case_files'] }), 'forge')).toBe(true);
    expect(isUnlocked(fresh({ seen: ['orientation', 'ranked_monsters'] }), 'merging')).toBe(true);
  });
});

describe('the merge nudge', () => {
  it('opens Mergers the first time three of a type share a rank, with a nudge naming them', () => {
    expect(isUnlocked(withGoblins(fresh(), 2), 'merging')).toBe(false);
    const three = withGoblins(fresh(), 3);
    expect(duplicateTrio(three)).toEqual({ type: 'goblin_grunt', rarity: 'common' });
    expect(isUnlocked(three, 'merging')).toBe(true);
    expect(mergeNudge(three)).toMatch(/three Common Goblin Grunts/);
  });
  it('three that a Merger cannot promote (epic) do not count; mixed ranks do not count', () => {
    expect(isUnlocked(withGoblins(fresh(), 3, { rarity: 'epic' }), 'merging')).toBe(false);
    const mixed = withGoblins(fresh(), 3);
    mixed.monsters = mixed.monsters.map(m => (m.uid === 'g:0' ? { ...m, rarity: 'uncommon' } : m));
    expect(isUnlocked(mixed, 'merging')).toBe(false);
  });
  it('once announced it stays open even after the trio is merged away', () => {
    const announced = announceUnlocks(baselineUnlocks(fresh()), ['merging']);
    expect(isUnlocked(announced, 'merging')).toBe(true);
  });
});

describe('announcements', () => {
  it('newlyUnlocked lists what a step opened, in schedule order', () => {
    expect(newlyUnlocked(fresh(), cleared(fresh(), 1))).toEqual(['traps', 'treasury', 'forge', 'incidents' /* v0.10 */, 'board_shapes' /* v1.0 B7 */]);
    expect(newlyUnlocked(cleared(fresh(), 3), cleared(fresh(), 4))).toEqual(['site_visits' /* v1 docs/54: mid-D4 (3rd win) */, 'directors', 'room_levels'] /* v0.10 R-011: Remodel waits for mid-Dungeon 5 */);
    expect(newlyUnlocked(fresh(), fresh())).toEqual([]);
  });
  it('a fresh company is baselined with nothing to announce; a D1 clear queues one memo; each shows once', () => {
    let c = fresh();
    expect(needsBaseline(c)).toBe(true);
    expect(pendingAnnouncements(c)).toEqual([]); // nothing before the baseline
    c = baselineUnlocks(c);
    expect(c.seen).toContain(BASELINE_MARK);
    expect(c.seen.filter(s => s.startsWith('unlock:'))).toEqual([]);
    expect(pendingAnnouncements(c)).toEqual([]);
    c = cleared(c, 1);
    expect(pendingAnnouncements(c)).toEqual(['traps', 'treasury', 'forge', 'incidents' /* v0.10 */, 'board_shapes' /* v1.0 B7 */]);
    c = announceUnlocks(c, ['traps', 'treasury', 'forge', 'incidents', 'board_shapes']);
    expect(pendingAnnouncements(c)).toEqual([]);
    expect(announceUnlocks(c, ['traps'])).toBe(c); // idempotent
    c = cleared(c, 4);
    expect(pendingAnnouncements(c)).toEqual(['red_tape' /* v0.9 WP-02; the Forge now opens at D1 (doc 38) */, 'case_files' /* v0.10 R-011 */, 'contracts' /* v0.10 R-011: mid-D3 */, 'temp_agency', 'strategy_board', 'stances' /* v0.10 */, 'board_meetings' /* v1.0 R-061, docs/50 */, 'site_visits' /* v1 docs/54 */, 'directors', 'room_levels', 'branch_offices', 'staffing_board' /* v1.0 B7: explain-only, last */]);
  });
  it('an existing save at dungeon 4 is not buried: what it has opens silently on first look', () => {
    const veteran = baselineUnlocks(cleared(fresh(), 4));
    expect(pendingAnnouncements(veteran)).toEqual([]);
    expect(isUnlocked(veteran, 'directors')).toBe(true);
    expect(pendingAnnouncements(cleared(veteran, 5))).toEqual(['remodel' /* v0.10 R-011: mid-D5 under the new table */, 'buyout', 'careers']);
    expect(baselineUnlocks(veteran)).toBe(veteran);
  });
  it('explainers wait for their department, then fire once', () => {
    const rich = fresh({ gold: 1e9, souls: 1e9 });
    expect(explainerDue(rich, 'treasury', { chestAffordable: true })).toBe(false);
    expect(explainerDue(cleared(rich, 1), 'treasury', { chestAffordable: true })).toBe(true);
    expect(explainerDue({ ...cleared(rich, 1), seen: [...rich.seen, 'treasury'] }, 'treasury', { chestAffordable: true })).toBe(false);
    expect(explainerDue(rich, 'strategy_board')).toBe(false);
    expect(explainerDue(cleared(rich, 3), 'strategy_board')).toBe(true);
    expect(explainerDue(withGoblins(rich, 2), 'ranked_monsters')).toBe(false);
    expect(explainerDue(withGoblins(rich, 3), 'ranked_monsters')).toBe(true);
    // A memo still due comes first: the explainer waits until it is read.
    const due = cleared(baselineUnlocks(rich), 1);
    expect(explainerDue(due, 'treasury', { chestAffordable: true })).toBe(false);
    expect(explainerDue(announceUnlocks(due, ['traps', 'treasury']), 'treasury', { chestAffordable: true })).toBe(true);
  });
});

describe('"Show all features"', () => {
  it('opens every department, announces nothing, and turns off cleanly', () => {
    const base = baselineUnlocks(fresh());
    const on = setShowAllFeatures(base, true);
    expect(showAllFeatures(on)).toBe(true);
    expect(open(on)).toEqual([...FEATURE_IDS]);
    expect(isEarned(on, 'buyout')).toBe(false); // the schedule itself is untouched
    expect(pendingAnnouncements(cleared(on, 2))).toEqual([]);
    const off = setShowAllFeatures(on, false);
    expect(off.prefs).toEqual({ autoEquip: true });
    expect(open(off)).toEqual(CORE);
  });
});

describe('save compatibility', () => {
  it('a save round-trips with the toggle and the announcement marks; nothing new is required', () => {
    const c = announceUnlocks(baselineUnlocks(cleared(setShowAllFeatures(fresh(), true), 1)), ['traps']);
    const back = decodeSave(encodeSave(c));
    expect(back.prefs.showAllFeatures).toBe(true);
    expect(back.seen).toEqual(expect.arrayContaining([BASELINE_MARK, announceMark('traps')]));
    expect(open(back)).toEqual(open(c));
    const plain = newCompany('plain');
    const again = decodeSave(encodeSave(plain));
    expect(again.prefs).toEqual({ autoEquip: true });
    expect(open(again)).toEqual(CORE);
  });
  it('an old save without prefs or seen still loads and reads as the core loop', () => {
    const { seen: _s, prefs: _p, ...old } = newCompany('old') as CompanyState & Record<string, unknown>;
    const back = decodeSave(encodeSave(old as unknown as CompanyState));
    expect(open(back)).toEqual(CORE);
    expect(needsBaseline(back)).toBe(true);
  });
});

describe('what the player sees', () => {
  it('a fresh Home is lean: no Temp Agency, no Today cell, one quiet "coming up" chip', () => {
    const c = baselineUnlocks(fresh());
    const html = renderToStaticMarkup(<HomeScreen company={c} act={act} />);
    expect(html).not.toContain('Temp Agency');
    expect(html.match(/data-locked=/g)).toHaveLength(1);
    expect(html).toContain('data-locked="traps"');
    expect(html).toContain('Opens after Dungeon 1');
    const strip = renderToStaticMarkup(<GoalsStrip company={c} act={act} onHome={() => {}} today={TODAY} now={0} />);
    expect(strip).not.toContain('Briefing');
    expect(strip.match(/class="v8-goal"/g)?.length).toBe(2);
  });
  it('Company shows only open departments plus one chip; Gear hides the Forge and Treasury until they open', () => {
    const c = baselineUnlocks(fresh());
    const company = renderToStaticMarkup(<CompanyScreen company={c} act={act} />);
    expect(company).not.toContain('Board of Directors');
    expect(company).toContain('data-locked="case_files"'); // v0.10 R-011: Case Files (Dungeon 2) is now the next Company department
    expect(company).toContain(opensAtLabel('case_files'));
    const gear = renderToStaticMarkup(<GearScreen company={c} act={act} initialTab="treasury" />);
    expect(gear).not.toContain('aria-label="Treasury"');
    expect(gear).not.toContain('>Forge<');
    expect(gear).toContain('data-locked="treasury"');
    const later = renderToStaticMarkup(<GearScreen company={cleared(c, 1)} act={act} initialTab="treasury" />);
    expect(later).toContain('aria-label="Treasury"');
    expect(later).not.toContain('data-locked="forge"'); // v0.9: the Forge opens with the Treasury
  });
  it('empty corridors offer traps only after Dungeon 1; the room-level pitch waits for Dungeon 4', () => {
    const c = baselineUnlocks(fresh());
    const d = c.dungeons[0]!;
    const corridor = d.tiles.findIndex(t => t.kind === 'corridor');
    const room = d.tiles.findIndex(t => t.kind === 'minion_room');
    expect(renderToStaticMarkup(<ManageDrawer company={c} act={act} n={1} target={{ tile: corridor }} onClose={() => {}} />)).toContain('data-locked="traps"');
    expect(renderToStaticMarkup(<ManageDrawer company={cleared(c, 1)} act={act} n={1} target={{ tile: corridor }} onClose={() => {}} />)).toContain('Build a trap here');
    expect(renderToStaticMarkup(<ManageDrawer company={c} act={act} n={1} target={{ tile: room }} onClose={() => {}} />)).not.toContain('2nd desk');
    expect(renderToStaticMarkup(<ManageDrawer company={cleared(c, 4)} act={act} n={1} target={{ tile: room }} onClose={() => {}} />)).toContain('2nd desk');
  });
  it('the memo lists each new department with its line and a 44 px "Show me"', () => {
    const c = cleared(baselineUnlocks(fresh()), 4);
    const ids = pendingAnnouncements(c).slice(-2);
    const html = renderToStaticMarkup(<UnlockCard company={c} ids={ids} onDone={() => {}} onShow={() => {}} />);
    expect(html).toContain('2 new departments opened');
    for (const id of ids) { expect(html).toContain(featureUnlock(id).line); expect(html).toContain(`data-unlock="${id}"`); }
    expect(html.match(/>Show me</g)).toHaveLength(2);
    const one = renderToStaticMarkup(<UnlockCard company={c} ids={['room_levels']} onDone={() => {}} onShow={() => {}} />);
    expect(one).toContain('New department opened');
    expect(one).toContain('Remodelling rooms pays off now');
  });
  it('nextLocked names the nearest closed department', () => {
    expect(nextLocked(fresh(), TIERED)).toBe('traps');
    expect(nextLocked(cleared(fresh(), 3), TIERED)).toBe('daily_briefing'); // 2 raids run: the Briefing opens at 10
    const busy = cleared(fresh(), 3);
    expect(nextLocked({ ...busy, counters: { ...busy.counters, raids: 25 } }, TIERED)).toBe('site_visits'); // v1 docs/54: Competitor Analysis (3rd D4 win), then the Board (5th), then room levels (D4 clear)
    expect(nextLocked(setShowAllFeatures(fresh(), true), TIERED)).toBeNull();
  });
});
