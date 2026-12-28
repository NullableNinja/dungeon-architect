// @vitest-environment jsdom
// v0.9.2 Team B: gameplay and UI fixes from the audit roadmap (docs/41 §4). One regression per master row.
import { act as reactAct, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { featureOn, setFeature } from '../src/v04/engine/features'; // v1.0 E9
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { CONTENT } from '../src/v04/engine/content';
import { addTrapPrice, dungeonOf, newDungeon, stationedIn, tempCount, trapCount, type BoardTile } from '../src/v04/engine/dungeon';
import { FRANCHISE, buyComponent, componentPrice, fitOut, goldPerPermit, layoutString, permitsLeft, removeTile, swapTiles, validateLayout } from '../src/v04/engine/franchise';
import { applyOps, remodelPreview } from '../src/v04/engine/remodel';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { HOARD, hoardCapGold } from '../src/v04/engine/shift';
import { raidIncomePerHour } from '../src/v04/engine/data05';
import { redTapeOpen } from '../src/v04/engine/redTape';
import { autoContinuePrep, autoStaff, relocateSource, relocateTeam } from '../src/v04/engine/staffing';
import { announceUnlocks, isEarned, isUnlocked, setShowAllFeatures, type FeatureId } from '../src/v04/engine/unlocks';
import { promoteMonster } from '../src/v04/engine/roster';
import { restampRewound } from '../src/v04/engine/away';
import { claimIncome } from '../src/v04/engine/dungeon';
import { addXp } from '../src/v04/engine/actions';
import { cardsForEntry } from '../src/v04/ui/events/eventCards';
import type { MonsterInstance, Rarity } from '../src/v04/engine/types';
import type { Act } from '../src/v04/ui/act';
import { DungeonsScreen } from '../src/v04/ui/DungeonsScreen';
import { GearScreen } from '../src/v04/ui/GearScreen';
import { CrewScreen } from '../src/v04/ui/CrewScreen';
import { Explainer } from '../src/v04/ui/help/Help';
import { CalmContext } from '../src/v04/ui/help/calm';
import { EXPLAINERS } from '../src/v04/ui/help/handbook';
import { explainerDue, nextExplainer } from '../src/v04/ui/help/seen';
import { Drawer } from '../src/v04/ui/paper';
import { LevelUpToast, companyBadge } from '../src/v04/ui/V04App';
import { buzz, noteGesture, setHapticsEnabled } from '../src/v04/ui/sound';
import { awayText, walletTarget } from '../src/v04/ui/AwayGoals';
import { HiringBoard } from '../src/v04/ui/TavernScreen'; // v1.0 S3: monster hiring is the HiringBoard (the Mixer's Recruit; the Tavern is adventurers)
import { StaffingPlan } from '../src/v04/ui/StaffingPlan';
import { TempAgency } from '../src/v04/ui/TempAgency';
import { Gate } from '../src/v04/ui/Unlocks';
import { objectiveText } from '../src/v04/ui/DailyBriefing';
import { TrayItem } from '../src/v04/ui/FranchiseEditor';
import { COMPONENTS } from '../src/v04/engine/franchise';
import { prefetchStatement } from '../src/v04/ui/DungeonsScreen'; // the Quarterly Statement is a lazy chunk (bundle budget)
// v0.36.1 (S3): this file tests the legacy Tavern board; Recruit tiers (live from v0.36.1) are tests/s3-recruit-tiers.test.tsx
import { afterAll as afterAllTiers, beforeAll as pinTiersOff } from 'vitest';
import { setFeature as setTiers } from '../src/v04/engine/features';
import { oldPrices } from './fixtures/oldPrices'; // S3: flatHires is live
pinTiersOff(() => setTiers('recruitTiers', false));
afterAllTiers(() => setTiers('recruitTiers', null));
beforeAll(async () => { await prefetchStatement(); }); // loaded once, it renders synchronously as before

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const H = 3_600_000;
let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; vi.useRealTimers(); });
const mount = (ui: React.ReactNode) => reactAct(() => root.render(ui));
const click = (el: Element | null | undefined) => { expect(el).toBeTruthy(); reactAct(() => { (el as HTMLElement).click(); }); };
const noop: Act = () => {};
/** Open departments the honest way: the "New department opened" mark counts as earned (unlocks.ts `isEarned`). */
const earn = (c: CompanyState, ids: FeatureId[]) => announceUnlocks(c, ids);
const showAll = (c: CompanyState) => setShowAllFeatures(c, true);
const base = (seed = 'v092'): CompanyState => { const c = newCompany(seed); return { ...c, counters: { ...c.counters, raids: 3 }, seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] }; };
const cleared = (c: CompanyState, deepest: number): CompanyState => {
  const d = c.dungeons[0]!;
  return { ...c, dungeons: [...Array.from({ length: deepest }, (_, i) => ({ ...d, n: i + 1, cleared: true })), newDungeon(c.seed, deepest + 1, 0)] };
};
/** A live company like V04App's: actions apply in order and errors leave it as it was. */
function Live({ start, children }: { start: CompanyState; children: (c: CompanyState, act: Act) => React.ReactNode }) {
  const [company, setCompany] = useState(start);
  const act: Act = fn => setCompany(cur => { try { return fn(cur); } catch { return cur; } });
  return <>{children(company, act)}</>;
}

// ---------- R-005 (REX-04): late-game inventories render 60 cells, then Show more ----------/** Whether the currency merge was on when this file was collected (the Handbook's words are fixed at that load). */
const MERGED_AT_LOAD = featureOn('currencyMerge');
// v1.0 E9 (lead, 2026-12-26): this file guards the switch-off rule (bones as their own currency), so it runs with the
// currency merge off even when a run forces it on (Q2's ship config); the merged wording has its own tests.
beforeEach(() => { setFeature('currencyMerge', false); });
afterEach(() => { setFeature('currencyMerge', null); });


describe('R-005: Gear and Crew render the first 60 and page the rest', () => {
  const rarities: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
  const stocked = (count: number): CompanyState => {
    const c = base('r005');
    const inventory = Array.from({ length: count }, (_, i) => ({ uid: `i:${1000 + i}`, defId: CONTENT.gear[i % CONTENT.gear.length]!.id, rarity: rarities[i % 5]!, level: 1 + (i % 50) }));
    return { ...c, inventory };
  };
  it('Gear shows 60 cells of 1,681, sorted across the whole inventory, and Show more adds the next 60', () => {
    const c = stocked(1681);
    mount(<GearScreen company={c} act={noop} />);
    const cells = () => [...document.querySelectorAll('.k-grid .k-tile--item')]; // v1.0 S4: K1's TileGrid/ItemTile
    // v1.0 S4 (the Blacksmith page): the Stockroom opens on three rows; "Show all" hands over to the 60-at-a-time pages.
    expect(cells()).toHaveLength(12);
    click(document.querySelector('[data-show-all]'));
    expect(cells()).toHaveLength(60);
    // Sorting happens before paging: the first cells are the best rarity in the whole inventory.
    expect(cells().every(el => el.getAttribute('data-rarity') === 'legendary')).toBe(true);
    expect(document.querySelector('.g6-count')?.textContent).toContain('1681 / 200 items');
    click(document.querySelector('[data-show-more]'));
    expect(cells()).toHaveLength(120);
    // Filters still work and start from a fresh page.
    click([...document.querySelectorAll('.k-chip')].find(b => b.textContent === 'Level'));
    expect(cells()).toHaveLength(60); // still showing all, from a fresh page
    expect(cells()[0]!.querySelector('.k-tile-lv')?.textContent).toBe('Lv 50');
  });
  it('a small inventory has no Show more', () => {
    mount(<GearScreen company={stocked(40)} act={noop} />);
    click(document.querySelector('[data-show-all]'));
    expect(document.querySelectorAll('.k-grid .k-tile--item')).toHaveLength(40);
    expect(document.querySelector('[data-show-more]')).toBeNull();
  });
  it('Crew shows 60 rows of 499 and pages the rest; the filter chips keep their counts', () => {
    const c = base('r005-crew');
    const monsters: MonsterInstance[] = Array.from({ length: 499 }, (_, i) => ({ uid: `m:${500 + i}`, type: 'goblin_grunt', level: 1 + (i % 40), xp: 0, gear: {}, name: `Grunt ${i}` }));
    mount(<CrewScreen company={{ ...c, monsters: [...c.monsters, ...monsters] }} act={noop} />);
    const rows = () => document.querySelectorAll('.v4-monster-list [data-monster-tile]'); // Package B prototype 02: tiles
    expect(rows()).toHaveLength(60);
    expect(document.body.textContent).toContain(`All ${499 + c.monsters.length}`);
    click(document.querySelector('[data-show-more]'));
    expect(rows()).toHaveLength(120);
  });
});

// ---------- R-021 (REX-02) and R-022 (REX-07): Auto-continue after Relocate team, and the pause banner ----------
describe('R-021 / R-022: Auto-continue statement', () => {
  /** D1 cleared on this raid, D2 open and empty, nobody idle: the statement asks for Relocate team. */
  const clearedStatement = (): CompanyState => {
    const c0 = autoStaff(base('r021'), 1);
    const d1 = dungeonOf(c0, 1);
    const c: CompanyState = { ...c0, dungeons: [{ ...d1, raidsWon: 4 }] };
    let won = finishRaid(startRaid(c, 1), true);
    if (!won.lastOutcome?.newDungeon) won = { ...won, dungeons: [...won.dungeons.map(d => ({ ...d, cleared: true })), ...(won.dungeons.some(d => d.n === 2) ? [] : [newDungeon(won.seed, 2, 0)])], lastOutcome: { ...won.lastOutcome!, cleared: true, newDungeon: 2 } };
    return { ...won, tavern: { ...won.tavern, candidates: [] } };
  };
  it('a dungeon-cleared statement asks to staff the new dungeon (no Relocate team: the lead); once staffed, its raids wait for the player (auto only after a clear)', () => {
    vi.useFakeTimers();
    const c = clearedStatement();
    expect(relocateSource(c, 2)).toBe(1);
    expect(stationedIn(dungeonOf(autoContinuePrep(c, 2), 2))).toHaveLength(0);
    mount(<Live start={c}>{(company, act) => <DungeonsScreen company={company} act={act} speed={1} onSpeed={() => {}} autopilot="continue" />}</Live>);
    expect(document.body.textContent).toContain('Auto-continue paused');
    // v1 juice R-008: the clear's Grand Opening holds the statement (like a drawer) until it is filed.
    click(document.querySelector('[data-grand-continue]'));
    // The lead (Tommy's Basement clear, H1 h1-045): never suggest moving crew out of a staffed, supervised branch.
    expect(document.querySelector('[data-relocate]')).toBeNull();
    expect(document.body.textContent).not.toContain('Relocate team');
    expect([...document.querySelectorAll('button')].some(b => b.textContent === 'Staff the new dungeon')).toBe(true);
    // The player staffs it by hand (here: the same move the stations make), and comes back to the statement.
    mount(<Live key="staffed" start={relocateTeam(c, 1, 2, Date.now())}>{(company, act) => <DungeonsScreen company={company} act={act} speed={1} onSpeed={() => {}} autopilot="continue" />}</Live>);
    const grand = document.querySelector('[data-grand-continue]'); if (grand) click(grand);
    // Tommy (2026-12-27): the new dungeon is the frontier, not cleared yet, so no countdown: the player starts it.
    expect(document.querySelector('[data-auto-paused="frontier"]')?.textContent).toContain('Auto-continue unlocks once you clear this dungeon');
    reactAct(() => { vi.advanceTimersByTime(5000); });
    expect(document.body.textContent).not.toContain('next raid in');
  });
  it('the pause reason is a banner at the top of the statement', () => {
    const c = clearedStatement();
    const html = renderToStaticMarkup(<DungeonsScreen company={c} act={noop} speed={1} onSpeed={() => {}} autopilot="continue" />);
    const outcome = new DOMParser().parseFromString(html, 'text/html').querySelector('.v5-outcome')!;
    const first = outcome.firstElementChild!;
    expect(first.classList.contains('v92-auto-banner')).toBe(true);
    expect(first.getAttribute('data-auto-paused')).toBe('staff');
    expect(first.getAttribute('role')).toBe('status');
    expect(first.textContent).toMatch(/^Auto-continue paused: staff the new dungeon first/);
    // Left by hand and three losses use the same banner (the v0.9 marker stays).
    const left = renderToStaticMarkup(<DungeonsScreen company={finishRaid(startRaid(base('r022'), 1), false, true)} act={noop} speed={1} onSpeed={() => {}} autopilot="continue" />);
    expect(left).toMatch(/class="v92-auto-banner"[^>]*data-auto-paused="left"/);
  });
  it('no banner when Auto-continue is off', () => {
    const html = renderToStaticMarkup(<DungeonsScreen company={clearedStatement()} act={noop} speed={1} onSpeed={() => {}} autopilot="off" />);
    expect(html).not.toContain('v92-auto-banner');
  });
});

// ---------- R-023 (REX-11): explainers wait for the away sheet and open drawers ----------
describe('R-023: explainers never open over the away sheet or another drawer', () => {
  const due = () => ({ ...base('r023'), counters: { ...base('r023').counters, raids: 4 }, seen: ['orientation', 'unlocks:baseline'] });
  const explainerOpen = () => !!document.querySelector('[role="dialog"][aria-label="' + EXPLAINERS.forks.title + '"]');
  it('a due explainer shows on its own', () => {
    mount(<Explainer id="forks" company={due()} act={noop} />);
    expect(explainerOpen()).toBe(true);
  });
  it('an open drawer (the away sheet holds one too) keeps it waiting', () => {
    mount(<Drawer open onClose={() => {}} title="Something else">x</Drawer>);
    reactAct(() => root.render(<><Drawer open onClose={() => {}} title="Something else">x</Drawer><Explainer id="forks" company={due()} act={noop} /></>));
    expect(explainerOpen()).toBe(false);
    // It shows once the other drawer closes.
    reactAct(() => root.render(<Explainer id="forks" company={due()} act={noop} />));
    expect(explainerOpen()).toBe(true);
  });
  it('the calm context says an overlay is up (away sheet, settings, ceremony)', () => {
    mount(<CalmContext.Provider value={{ autopilot: 'off', raidOnScreen: false, overlay: true }}><Explainer id="forks" company={due()} act={noop} /></CalmContext.Provider>);
    expect(explainerOpen()).toBe(false);
  });
  it('once showing, its own drawer does not hide it', () => {
    mount(<Explainer id="forks" company={due()} act={noop} />);
    reactAct(() => {});
    expect(explainerOpen()).toBe(true);
  });
});

// ---------- R-052 (REX-05): level-up toasts leave under reduced motion ----------
describe('R-052: level-up toasts leave without animationend', () => {
  it('a timer removes the toast when no animation runs', () => {
    vi.useFakeTimers();
    const done = vi.fn();
    mount(<LevelUpToast onDone={done}><b>Grunt</b></LevelUpToast>);
    expect(done).not.toHaveBeenCalled();
    reactAct(() => { vi.advanceTimersByTime(3000); });
    expect(done).toHaveBeenCalledTimes(1);
  });
});

// ---------- R-053 (REX-06): haptics on user gestures only ----------
describe('R-053: buzz only right after a user gesture', () => {
  it('no gesture, no vibration; a tap allows it', () => {
    const vibrate = vi.fn(() => true);
    Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true });
    setHapticsEnabled(true);
    vi.useFakeTimers();
    vi.setSystemTime(10_000_000);
    buzz(8);
    expect(vibrate).not.toHaveBeenCalled();
    noteGesture();
    buzz(8);
    expect(vibrate).toHaveBeenCalledTimes(1);
    vi.setSystemTime(10_000_000 + 5_000);
    buzz(8);
    expect(vibrate).toHaveBeenCalledTimes(1);
  });
});

// ---------- R-016 (JUN-03): explainers match the rollout ----------
describe('R-016: the Forge and Fine-Tuning explainers match the rollout', () => {
  it('the Forge card is due when the Forge opens at the Dungeon 1 clear, at rank 1', () => {
    const c = earn(cleared(base('r016'), 1), ['forge', 'treasury', 'traps']);
    expect(c.rank).toBe(1);
    expect(isUnlocked(c, 'forge')).toBe(true);
    // v1.0 UX pass 2 (readiness #5): the Forge memo says what the Forge card said, so once it is read the card is too.
    expect(nextExplainer(showAll({ ...c, seen: (c.seen ?? []).filter(id => id !== 'unlock:forge') }), ['forge', 'blacksmith', 'treasury'])).toBe('forge'); // no memo (Show all features): the card still explains
    expect(explainerDue(c, 'forge')).toBe(false);
    // v1.0 E9: the Handbook words are fixed when it loads (copyRules.ts), so the Forge's currency is the one in force then.
    expect(EXPLAINERS.forge.body).toMatch(MERGED_AT_LOAD ? /gold/i : /bones/i);
    expect(EXPLAINERS.blacksmith.body).not.toMatch(/Rank 3 opens the Forge/);
    expect(EXPLAINERS.blacksmith.body).toMatch(/Rank 3 adds/);
  });
  it('a save that already read the Blacksmith card is not told about the Forge again', () => {
    const c = earn(cleared({ ...base('r016b'), rank: 3, seen: ['orientation', 'unlocks:baseline', 'blacksmith'] }, 1), ['forge']);
    expect(explainerDue(c, 'forge')).toBe(false);
  });
  // v0.10-int (20261224-claude-v10-int-001): superseded. The card now comes with the Fine-Tuning row at rank 2 and says
  // the rest of the board opens after Dungeon 3 (tests/v10-int.test.tsx), instead of waiting for the Strategy Board.
  it('the Fine-Tuning card comes with its row at rank 2, before the Strategy Board', () => {
    const rank1 = cleared(base('r016c'), 1);
    expect(explainerDue(rank1, 'soul_tuning')).toBe(false);
    expect(explainerDue({ ...rank1, rank: 2 }, 'soul_tuning')).toBe(true);
    expect(explainerDue(earn(cleared({ ...base('r016c'), rank: 2 }, 3), ['strategy_board']), 'soul_tuning')).toBe(true);
    expect(EXPLAINERS.soul_tuning.body).toMatch(/after Dungeon 3/);
    expect(EXPLAINERS.soul_tuning.body).not.toMatch(/^Rank 2 opens/);
  });
});

// ---------- R-051 (VERA-03): "Show all features" is view-only ----------
describe('R-051: Show all features reveals screens without changing rules', () => {
  it('Red Tape follows the real schedule', () => {
    const fresh = base('r051');
    expect(redTapeOpen(showAll(fresh))).toBe(false);
    expect(redTapeOpen(cleared(fresh, 2))).toBe(true);
  });
  it('Auto-continue calls no temps before the Temp Agency is earned', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    const won = finishRaid(startRaid(autoStaff(base('r051-t'), 1), 1), true);
    const next = autoContinuePrep(showAll({ ...won, lastOutcome: null }), 1);
    expect(tempCount(dungeonOf(next, 1), next)).toBe(0);
    expect(isEarned(next, 'temp_agency')).toBe(false);
    const open = autoContinuePrep(earn({ ...won, lastOutcome: null }, ['temp_agency']), 1);
    expect(tempCount(dungeonOf(open, 1), open)).toBeGreaterThan(0);
  });
  // v0.10 R-011 (20261224-claude-v10-balance-001): Remodel now opens at the 4th win in Dungeon 5 (was the Dungeon 4 clear).
  it('Remodel edits wait for their opening (4 wins in Dungeon 5), whatever the toggle says', () => {
    const c = { ...showAll(base('r051-r')), gold: 1e6 };
    const corridor = dungeonOf(c, 1).tiles.findIndex((t, i) => i > 0 && t.kind === 'corridor');
    expect(() => applyOps(c, 1, [{ op: 'buy', id: 'trap:spikes', slot: corridor }])).toThrow(/Remodel opens after 4 wins in Dungeon 5/);
    expect(remodelPreview(c, 1, [{ op: 'buy', id: 'trap:spikes', slot: corridor }]).ok).toBe(false);
    const open = earn(c, ['remodel']);
    expect(dungeonOf(applyOps(open, 1, [{ op: 'buy', id: 'trap:spikes', slot: corridor }]), 1).tiles[corridor]!.kind).toBe('trap');
  });
  it('a department the toggle reveals early is shown locked, with its opening note', () => {
    const c = showAll(base('r051-ui'));
    const html = renderToStaticMarkup(<Gate company={c} id="buyout"><button type="button">Sell the company</button></Gate>);
    expect(html).toContain('Sell the company');
    expect(html).toMatch(/<div[^>]*class="v92-preview"[^>]*inert=""/);
    expect(html).toContain('Opens after Dungeon 5');
    expect(renderToStaticMarkup(<Gate company={base('r051-ui')} id="buyout"><b>x</b></Gate>)).toBe('');
    expect(renderToStaticMarkup(<Gate company={earn(base('r051-ui'), ['buyout'])} id="buyout"><b>x</b></Gate>)).toBe('<b>x</b>');
  });
  it('the Temp Agency chip under the toggle is a locked preview', () => {
    const c = showAll(autoStaff(base('r051-temp'), 1));
    const html = renderToStaticMarkup(<TempAgency company={c} act={noop} n={1} />);
    expect(html).toContain('Temp Agency');
    expect(html).toMatch(/class="v92-preview"[^>]*inert=""/);
    expect(html).toContain('Opens after Dungeon 3');
    // Earned for real: no preview wrapper.
    expect(renderToStaticMarkup(<TempAgency company={earn(c, ['temp_agency'])} act={noop} n={1} />)).not.toContain('v92-preview');
  });
});

// ---------- R-024 / R-040 (VERA-01, -02, -07): Remodel caps and the tray's trap price (Decision 1) ----------
describe('R-024: at most 3 build sites and 2 memos per floor plan', () => {
  const open = (seed = 'r024'): CompanyState => ({ ...earn(base(seed), ['remodel']), gold: 1e9 });
  const corridors = (c: CompanyState) => dungeonOf(c, 1).tiles.map((t, i) => (i > 0 && t.kind === 'corridor' ? i : -1)).filter(i => i >= 0);
  const count = (c: CompanyState, kind: string) => dungeonOf(c, 1).tiles.filter(t => t.kind === kind).length;
  it('the caps are in the tuning table', () => {
    expect(FRANCHISE.maximum).toMatchObject({ build: 3, memo: 2 });
  });
  for (const [id, cap] of [['build', 3], ['memo', 2]] as const) it(`buying ${id} tiles stops at ${cap} (or the standard plan's count)`, () => {
    let c = open(`r024-${id}`);
    const standard = count(c, id);
    let refused = '';
    for (const slot of corridors(c)) { try { c = buyComponent(c, 1, id, slot); } catch (e) { refused = (e as Error).message; break; } }
    expect(count(c, id)).toBe(Math.max(cap, standard));
    expect(refused).toMatch(new RegExp(`At most ${Math.max(cap, standard)}`));
  });
  it('an old over-cap floor plan keeps working but cannot add more', () => {
    let c = open('r024-old');
    // A save from v0.9.1: three traps turned into bought build sites, six in all (the standard plan has three).
    const slots = dungeonOf(c, 1).tiles.map((t, i) => (t.kind === 'trap' ? i : -1)).filter(i => i >= 0).slice(0, 3);
    expect(count(c, 'build') + slots.length).toBe(6);
    const tiles = dungeonOf(c, 1).tiles.map((t, i): BoardTile => (slots.includes(i) ? { kind: 'build', level: 1, paid: { permits: 0, gold: 100 } } : t));
    c = { ...c, dungeons: [{ ...dungeonOf(c, 1), tiles, franchise: { v: 1, standard: layoutString(dungeonOf(c, 1).tiles) } }] };
    expect(validateLayout(dungeonOf(c, 1)).some(p => p.code === 'maximum')).toBe(true);
    // Raids still start on it.
    expect(startRaid(c, 1).raid).toBeTruthy();
    // Other edits still work (a swap of two non-build tiles).
    const others = dungeonOf(c, 1).tiles.map((t, i) => (i > 0 && t.kind !== 'build' && t.kind !== 'campfire' && t.kind !== 'shrine' ? i : -1)).filter(i => i >= 0);
    expect(() => swapTiles(c, 1, others[0]!, others[1]!)).not.toThrow();
    // Removing one is fine; adding one is refused.
    expect(count(removeTile(c, 1, slots[0]!), 'build')).toBe(5);
    const free = corridors(c)[0]!;
    expect(() => buyComponent(c, 1, 'build', free)).toThrow(/At most 3 build sites/);
    expect(remodelPreview(c, 1, [{ op: 'buy', id: 'build', slot: free }]).ok).toBe(false);
  });
  it('the tray says when a component is at its cap', () => {
    let c = open('r024-tray');
    for (const slot of corridors(c)) { try { c = buyComponent(c, 1, 'memo', slot); } catch { break; } }
    const memo = COMPONENTS.find(x => x.id === 'memo')!;
    const html = renderToStaticMarkup(<TrayItem company={c} d={dungeonOf(c, 1)} component={memo} slot={corridors(c)[0]!} locked={false} onBuy={() => {}} />);
    expect(html).toContain('disabled');
    expect(html).toMatch(/At most 2 memos/);
  });
});
describe('R-040: the tray sells a trap at the Manage drawer\'s escalating price once permits are spent', () => {
  it('with no permits left, a trap costs max(flat, addTrapPrice)', () => {
    let c: CompanyState = { ...earn(base('r040'), ['remodel']), gold: 1e9 };
    const rooms = dungeonOf(c, 1).tiles.map((t, i) => (t.kind === 'minion_room' ? i : -1)).filter(i => i >= 0);
    for (const slot of rooms) for (let k = 0; k < FRANCHISE.fitCap && permitsLeft(dungeonOf(c, 1)) > 0; k++) c = fitOut(c, 1, slot);
    expect(permitsLeft(dungeonOf(c, 1))).toBe(0);
    const d = dungeonOf(c, 1);
    const want = Math.max(2 * goldPerPermit(1), addTrapPrice(c, 1));
    expect(componentPrice(d, 'trap:spikes', 0, c)).toEqual({ permits: 0, gold: want });
    const corridor = d.tiles.findIndex((t, i) => i > 0 && t.kind === 'corridor');
    const after = buyComponent(c, 1, 'trap:spikes', corridor);
    expect(c.gold - after.gold).toBe(want);
    expect(trapCount(dungeonOf(after, 1))).toBe(trapCount(d) + 1);
    // Permits stay the free design budget.
    expect(componentPrice({ ...d, tiles: dungeonOf(base('r040'), 1).tiles }, 'trap:spikes', 5, c)).toEqual({ permits: 2, gold: 0 });
  });
  it('at Dungeon 8 with nine traps the next trap costs the same in the tray and the drawer', () => {
    const c = earn(base('r040-d8'), ['remodel']);
    const d8 = { ...newDungeon(c.seed, 8, 0) };
    const traps = trapCount(d8);
    const company: CompanyState = { ...c, dungeons: [d8] };
    expect(componentPrice(d8, 'trap:spikes', 0, company).gold).toBe(addTrapPrice(company, 8));
    expect(traps).toBeGreaterThan(0);
  });
});

// ---------- R-086 (VERA-08): Hoard's cap uses the best-ever frontier ----------
describe('R-086: the Hoard cap after a buyout and in divisions', () => {
  it('follows the deepest dungeon ever reached, not the active board', () => {
    const c = base('r086');
    const reset = { ...c, milestones: { cleared: 7 } };
    expect(hoardCapGold(reset)).toBe(Math.round(HOARD.capHours * raidIncomePerHour(8)));
    const division: CompanyState = { ...reset, division: 'postal', divisions: { hq: cleared(c, 7).dungeons } };
    expect(hoardCapGold(division)).toBeGreaterThanOrEqual(hoardCapGold(reset));
    expect(hoardCapGold(c)).toBe(Math.round(HOARD.capHours * raidIncomePerHour(1)));
  });
});

// ---------- R-012 (DANA-08/09): honest Free labels and the Company badge ----------
describe('R-012: Free only where it is free, and a Company badge for free training', () => {
  // QA 61 #2 (docs/audits/61_QA_V011.md) superseded the label: tapping any free card spends the free hire, so each one says
  // "Hire · Free" and, when it is the last free hire, what the next hire costs (tests/qa-v011.test.tsx).
  it('every free card says Free; with one free hire left each also says it is the last one', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    const c0 = base('r012');
    // One free hire left (TUNING.freeHires is 5): four on staff.
    const c: CompanyState = { ...c0, monsters: [...c0.monsters, { ...c0.monsters[0]!, uid: 'm:extra' }].slice(0, 4), gold: 0 };
    expect(c.monsters).toHaveLength(4);
    const html = renderToStaticMarkup(<HiringBoard company={c} act={noop} />);
    const free = (html.match(/Hire · Free/g) ?? []).length;
    expect(free).toBe(c.tavern.candidates.length);
    expect((html.match(/Your last free hire/g) ?? []).length).toBe(free);
    expect(html).not.toContain('after your free hire');
  });
  it('the Company tab is badged when a training level is free or a promotion is ready', () => {
    const c = base('r012-b');
    expect(c.attributes.might).toBeLessThanOrEqual(1);
    expect(companyBadge(c)).toBe(true);
    const trained = { ...c, attributes: Object.fromEntries(Object.keys(c.attributes).map(k => [k, 2])) as CompanyState['attributes'], gold: 0 };
    expect(companyBadge(trained)).toBe(false);
  });
});

// ---------- R-055 (MARCUS-16): the Briefing's merge objective counts monster Mergers ----------
describe('R-055: Mergers count toward the merge objective', () => {
  it('a monster Merger bumps the lifetime merge counter, and the objective says both', () => {
    const c0 = newCompany('r055');
    const extra: MonsterInstance[] = ['a', 'b', 'c'].map(k => ({ uid: `m:${k}`, type: 'goblin_grunt', level: 3, xp: 0, gear: {}, rarity: 'common' }));
    const c = { ...c0, gold: 1e7, monsters: [...c0.monsters, ...extra] };
    const before = c.stats?.merges ?? 0;
    expect(promoteMonster(c, 'm:a', ['m:b', 'm:c']).stats?.merges).toBe(before + 1);
    expect(objectiveText({ kind: 'merge', target: 2 } as Parameters<typeof objectiveText>[0])).toMatch(/Merger/);
  });
});

// ---------- R-066 (JUN-20, DANA-19): copy errors ----------
describe('R-066: copy', () => {
  it('one monster jumps the party; two monsters jump it', () => {
    const card = (k: number) => cardsForEntry({ kind: 'minion_room', tile: 3, text: 'Ambush', ev: { monsters: k } } as Parameters<typeof cardsForEntry>[0], 'k')[0]!.headline;
    expect(card(1)).toBe('Ambush! 1 monster jumps the party');
    expect(card(2)).toBe('Ambush! 2 monsters jump the party');
  });
});

// ---------- R-069 (REX-12): the chits fly to the wallet chips ----------
describe('R-069: Collect-all chits target the wallet chips', () => {
  it('finds the v0.8 wallet buttons', () => {
    document.body.innerHTML = '<div class="v4-wallet"><button data-currency="gold"><span>g</span></button><button data-currency="souls"><span>s</span></button></div>';
    expect(walletTarget('gold')?.getAttribute('data-currency')).toBe('gold');
    expect(walletTarget('souls')?.getAttribute('data-currency')).toBe('souls');
  });
});

// ---------- R-070 (REX-15): the away time is readable ----------
describe('R-070: away time on the haul sheet', () => {
  it('hours under two days, days after, and a cap at a month', () => {
    expect(awayText(3.5, false, 12)).toBe('3 h 30 min');
    expect(awayText(50, false, 12)).toBe('2 days');
    expect(awayText(499_426, true, 12)).toBe("30+ days (supervisors' pay tapers off after 30 min)");
    expect(awayText(13, true, 12)).toBe("13 h (supervisors' pay tapers off after 30 min)");
  });
});

// ---------- R-080 (REX-03): a corrected clock re-stamps supervisors silently ----------
describe('R-080: clock correction', () => {
  it('rewound supervisors are re-stamped to now with the debt rules, so the haul sheet comes back', () => {
    const c0 = base('r080');
    const d = { ...dungeonOf(c0, 1), cleared: true, manager: { level: 1, xp: 0 }, lastClaim: 0 } as typeof c0.dungeons[number];
    const c = autoStaff({ ...c0, dungeons: [d] }, 1);
    const ahead = 400 * 24 * H;
    const paid = claimIncome(c, 1, ahead, addXp); // the fast clock pays one cap
    const now = ahead - 398 * 24 * H; // corrected
    expect(dungeonOf(paid, 1).lastClaim).toBe(ahead);
    const fixed = restampRewound(paid, now);
    expect(dungeonOf(fixed, 1).lastClaim).toBe(now);
    expect(fixed.gold).toBe(paid.gold); // pays nothing
    expect(restampRewound(fixed, now)).toBe(fixed); // idempotent
    // Nothing rewound: the same object.
    expect(restampRewound(c, 1000)).toBe(c);
  });
});

// ---------- R-036 (JUN-14): the rollout leaks ----------
describe('R-036: no Temp Agency or voucher box before they open', () => {
  it('the Staffing plan offers no temps before the Dungeon 3 clear', () => {
    const c = autoStaff({ ...base('r036'), monsters: base('r036').monsters.slice(0, 1) }, 1);
    mount(<StaffingPlan company={c} act={noop} initialOpen />);
    expect(document.body.textContent).not.toMatch(/Temp Agency|Temps for D/);
    reactAct(() => root.render(<StaffingPlan company={earn(c, ['temp_agency'])} act={noop} initialOpen />));
    expect(document.body.textContent).toMatch(/Temps for D1/);
  });
  it('the Hire tab has no voucher box until the first voucher', () => {
    expect(renderToStaticMarkup(<HiringBoard company={base('r036-v')} act={noop} />)).not.toContain('Exit Interview vouchers');
    expect(renderToStaticMarkup(<HiringBoard company={{ ...base('r036-v'), exitVouchers: 1 }} act={noop} />)).toContain('Exit Interview vouchers: 1/');
  });
});

