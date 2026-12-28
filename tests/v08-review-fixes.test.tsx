// v0.8 pre-publish review fixes (20261223-claude-v08-review-fixes-001): one regression per finding.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features'; // v0.36.1: the M-3 block pins `intro` off
import { Suspense } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { prerender } from 'react-dom/static';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { dismissOutcome, finishRaid, startRaid } from '../src/v04/engine/raid';
import { addXp, promote } from '../src/v04/engine/actions';
import { claimIncome, dungeonOf, newDungeon, pendingIncome, stationedIn, tempCount } from '../src/v04/engine/dungeon';
import { autoContinuePrep, autoStaff, relocateSource, relocateTeam } from '../src/v04/engine/staffing';
import { getStronger } from '../src/v04/engine/advice';
import { stampInterim, isInterim } from '../src/v04/engine/firstSession';
import { nowGoal } from '../src/v04/engine/goals';
import { roomName } from '../src/v04/engine/content07';
import { offlineCapHours } from '../src/v04/engine/data05';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { CORES, type MonsterInstance } from '../src/v04/engine/types';
import { announceUnlocks, baselineUnlocks, isEarned, isUnlocked, pendingAnnouncements, setShowAllFeatures } from '../src/v04/engine/unlocks';
import { HomeScreen } from '../src/v04/ui/HomeScreen';
import { lazyScreen } from '../src/v04/ui/lazyScreens';
import type { Act } from '../src/v04/ui/act';
import { oldPrices } from './fixtures/oldPrices'; // S3: flatHires is live

const act: Act = () => {};
const H = 3_600_000;
const load = (name: string) => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const showAll = (c: CompanyState) => setShowAllFeatures(c, true);
/** v0.9.2 R-051: Show all is view-only, so "department open" means earned (its unlock memo filed). */
const opened = (c: CompanyState) => announceUnlocks(c, ['temp_agency', 'strategy_board', 'merging']);
/** The review's repro company: a new player's company with its first raid won and the outcome on screen. */
const firstWin = (seed = 'review-x') => stampInterim(finishRaid(startRaid(newPlayerCompany(seed), 1), true), 1_000_000);

describe('I-1: no temps, talents or mergers before their department opens', () => {
  it('Auto-continue after the first win calls no temps while the Temp Agency is closed', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    const won = firstWin();
    expect(won.lastOutcome?.won).toBe(true);
    expect(isUnlocked(won, 'temp_agency')).toBe(false);
    const next = autoContinuePrep(dismissOutcome(won), 1);
    expect(tempCount(dungeonOf(next, 1), next)).toBe(0);
    expect(isUnlocked(next, 'temp_agency')).toBe(false);
    // The next raid's outcome has no temp payroll.
    const after = finishRaid(startRaid(next, 1), true);
    expect(after.lastOutcome?.temps ?? 0).toBe(0);
    // With the agency open, the same step still calls temps (the feature itself is unchanged).
    const open = autoContinuePrep(dismissOutcome(opened(won)), 1);
    expect(tempCount(dungeonOf(open, 1), open)).toBeGreaterThan(0);
  });

  it('Relocate team leaves the old desks empty while the Temp Agency is closed, and the copy says nothing of temps', () => {
    const c0 = autoStaff(newCompany('review-reloc'), 1);
    const c: CompanyState = { ...c0, counters: { ...c0.counters, raids: 2 }, seen: ['orientation', 'forks', 'cards'], dungeons: [{ ...dungeonOf(c0, 1), cleared: true }, newDungeon(c0.seed, 2, 0)] };
    expect(relocateSource(c, 2)).toBe(1);
    const moved = relocateTeam(c, 1, 2, 0);
    expect(stationedIn(dungeonOf(moved, 2)).length).toBeGreaterThan(0);
    expect(tempCount(dungeonOf(moved, 1), moved)).toBe(0);
    expect(isUnlocked(moved, 'temp_agency')).toBe(false);
    // The lead (2026-12-28): the Dungeons page no longer suggests relocating a team (never move crew out of a staffed,
    // supervised branch); relocating by hand stays in Staffing, and the engine's move is unchanged.
    const html = renderToStaticMarkup(<HomeScreen company={c} act={act} focus={2} />);
    expect(html).not.toContain('Relocate team from');
    expect(html).not.toContain('data-relocate');
    // Open agency: temps backfill when the move is made.
    const openC = opened(c);
    expect(tempCount(dungeonOf(relocateTeam(openC, 1, 2, 0), 1), openC)).toBeGreaterThan(0);
    expect(renderToStaticMarkup(<HomeScreen company={openC} act={act} focus={2} />)).not.toContain('Relocate team from');
  });

  it('Get Stronger offers no temps or Strategy Board node while those departments are closed', () => {
    const won = firstWin();
    // A staffed room at Lv 5, so the first Operations node (rooms +% per level) really would help.
    const w = dismissOutcome(won), d1 = dungeonOf(w, 1), room = Number(Object.keys(d1.rooms).find(t => (d1.rooms[t] ?? []).length > 0));
    const c: CompanyState = { ...w, gold: 1e9, souls: 1e9, lastOutcome: { ...won.lastOutcome!, won: false },
      dungeons: w.dungeons.map(d => (d.n === 1 ? { ...d, tiles: d.tiles.map((t, i) => (i === room ? { ...t, level: 5 } : t)) } : d)) };
    expect(isUnlocked(c, 'temp_agency') || isUnlocked(c, 'strategy_board')).toBe(false);
    const kinds = getStronger(c, 1, 99).map(a => a.kind);
    expect(kinds).not.toContain('temps');
    expect(kinds).not.toContain('talent');
    // Applying every row keeps both departments closed (nothing grandfathers them open).
    for (const a of getStronger(c, 1, 99)) {
      const after = a.apply(c);
      expect(isEarned(after, 'temp_agency'), a.title).toBe(false);
      expect(isEarned(after, 'strategy_board'), a.title).toBe(false);
    }
    const open = getStronger(opened(c), 1, 99).map(a => a.kind); // both departments open: both rows are offered
    expect(open).toContain('temps');
    expect(open).toContain('talent');
  });

  it('Get Stronger offers a merger only once Mergers are open', () => {
    const base = firstWin();
    const posted = dungeonOf(base, 1).bosses.final[0]!;
    const m = base.monsters.find(x => x.uid === posted)!;
    const donors: MonsterInstance[] = [{ ...m, uid: 'm:donor1' }, { ...m, uid: 'm:donor2' }];
    const c: CompanyState = { ...dismissOutcome(base), gold: 1e9, monsters: [...base.monsters, ...donors] };
    // Three of a kind is exactly what opens Mergers, so the row and the department arrive together.
    expect(isUnlocked(c, 'merging')).toBe(true);
    expect(getStronger(c, 1, 99).map(a => a.kind)).toContain('merger');
  });
});

describe('I-2: wallet chips have a 44 px hit area', () => {
  it('the chip button is at least 44 px tall (the pill inside can stay smaller)', () => {
    // Package D's HUD (system/system.css): each currency is a 44 px button around a 34 px ticket stub.
    const css = readFileSync('src/v04/ui/system/system.css', 'utf8');
    const rule = css.match(/\.ds-coin\s*\{[^}]*\}/)?.[0] ?? '';
    expect(rule).toMatch(/height:\s*var\(--tap\)/);
    expect(css).toMatch(/--tap:\s*44px/);
    expect(css.match(/\.ds-coin-stub\s*\{[^}]*\}/)?.[0]).toMatch(/height:\s*34px/);
  });
});

describe('M-1: a rewind adds no more clock debt than the claim paid', () => {
  it('120 h fast with a 12 h cap, corrected: the debt is the 12 h paid, not 120 h', () => {
    let c = load('8h');
    const cap = offlineCapHours(c.rank) * H;
    const t0 = Math.max(...c.dungeons.map(d => d.lastClaim));
    c = claimIncome(c, 1, t0, addXp);
    const fast = claimIncome(c, 1, t0 + 120 * H, addXp); // the device clock ran 120 h fast
    expect(fast.gold).toBeGreaterThan(c.gold);
    c = claimIncome(fast, 1, t0, addXp); // corrected
    expect(dungeonOf(c, 1).clockDebtMs).toBe(cap);
    expect(pendingIncome(c, dungeonOf(c, 1), t0 + cap).hours).toBe(0);
    expect(pendingIncome(c, dungeonOf(c, 1), t0 + cap + H).hours).toBeCloseTo(1, 6);
    // A partial correction keeps the forfeited stretch: two steps back owe the same 12 h as one.
    const half = claimIncome(claimIncome(fast, 1, t0 + 60 * H, addXp), 1, t0, addXp);
    expect(dungeonOf(half, 1).clockDebtMs).toBe(cap);
    // It survives a reload.
    expect(dungeonOf(decodeSave(encodeSave(c)), 1).clockDebtMs).toBe(cap);
  });

  it('flipping 120 h forward and back again never pays more than an honest collector would over those 120 h', () => {
    let c = load('8h');
    const cap = offlineCapHours(c.rank);
    const t0 = Math.max(...c.dungeons.map(d => d.lastClaim));
    c = claimIncome(c, 1, t0, addXp);
    let paid = 0;
    for (let k = 0; k < 30; k++) {
      const f = claimIncome(c, 1, t0 + 120 * H, addXp);
      paid += pendingIncome(c, dungeonOf(c, 1), t0 + 120 * H).hours;
      c = claimIncome(f, 1, t0, addXp);
    }
    expect(paid).toBeLessThanOrEqual(120 + 1e-6);
    expect(paid).toBeGreaterThanOrEqual(cap);
    // The time borrowed is owed back in full: nothing more until real time passes 120 h.
    expect(dungeonOf(c, 1).clockDebtMs).toBe(120 * H);
    expect(pendingIncome(c, dungeonOf(c, 1), t0 + 120 * H).hours).toBe(0);
  });
});

describe('M-2: promotion gems on pre-v0.8 bought-out saves', () => {
  it('a pre-v0.8 bought-out save has no record of its past rank, so the one-time over-payment is accepted and documented', () => {
    const bought = load('state-buyout');
    const { milestones: _m, ...old } = bought;
    const ready = (c: CompanyState): CompanyState => ({ ...c, attributes: Object.fromEntries(CORES.map(k => [k, 10])) as CompanyState['attributes'], counters: { ...c.counters, raidsWon: 999 } });
    const legacy = decodeSave(encodeSave(old as CompanyState));
    expect(legacy.milestones?.rank).toBeUndefined();
    expect(promote(ready(legacy)).gems).toBeGreaterThan(legacy.gems);
    // A v0.8 buyout records the mark, so it never re-pays.
    const marked: CompanyState = { ...bought, milestones: { ...bought.milestones, rank: 5 } };
    expect(promote(ready(marked)).gems).toBe(marked.gems);
    const doc = readFileSync('docs/34_EXPLOIT_AUDIT.md', 'utf8');
    expect(/one-time over-payment/i.test(doc)).toBe(true);
  });
});

describe('M-3: an interim supervisor on a cleared dungeon is a Now goal', () => {
  // v0.36.1 (the walkthrough live): this is the v0.8 first-raid and Interim Supervisor path, which runs with `intro` off; a
  // new company now starts in the Dungeon 1 walkthrough (tests/v1-intro-*.test.ts), so the block pins the switch off.
  beforeAll(() => setFeature('intro', false));
  afterAll(() => setFeature('intro', null));
  it('"Make your supervisor permanent (free)" links to the Supervisor chip', () => {
    const won = dismissOutcome(firstWin());
    const c: CompanyState = { ...won, tavern: { ...won.tavern, candidates: [] }, dungeons: won.dungeons.map(d => (d.n === 1 ? { ...d, cleared: true } : d)) };
    expect(isInterim(dungeonOf(c, 1))).toBe(true);
    const goal = nowGoal(c, 1_000_000);
    expect(goal.text).toBe('Make your supervisor permanent (free)');
    expect(goal.go).toEqual({ office: 1 });
    // Not before the dungeon is cleared.
    expect(nowGoal({ ...c, dungeons: won.dungeons }, 1_000_000).id).not.toMatch(/permanent/);
  });
});

describe('M-4: Get Stronger names rooms', () => {
  it('a room upgrade row uses the room name, never "room 2"', () => {
    const won = firstWin();
    const c: CompanyState = { ...dismissOutcome(won), gold: 1e9 };
    const d = dungeonOf(c, 1);
    const up = getStronger(c, 1, 99).find(a => a.kind === 'upgrade');
    expect(up).toBeTruthy();
    const tile = Number(Object.keys(d.rooms).find(t => (d.rooms[t] ?? []).length > 0));
    expect(up!.title).toContain(roomName(d, tile));
    expect(up!.title).not.toMatch(/room \d/i);
  });
});

describe('M-5: a tab chunk that fails to load does not crash the app', () => {
  const html = async (node: React.ReactNode) => {
    const { prelude } = await prerender(<Suspense fallback={<i>loading</i>}>{node}</Suspense>);
    return new Response(prelude).text();
  };
  it('retries the import once, then shows a retry button; a retry that works renders the screen', async () => {
    let calls = 0, ok = false;
    const s = lazyScreen(async () => { calls++; if (!ok) throw new Error('chunk 404'); return { Screen: ({ label }: { label: string }) => <b>{label}</b> }; }, m => m.Screen);
    const first = await html(<s.Component label="hello" />);
    expect(calls).toBe(2);
    expect(first).toContain('Couldn’t load this screen. Tap to retry');
    ok = true;
    s.retry();
    expect(await html(<s.Component label="hello" />)).toContain('<b>hello</b>');
  });
  it('a first failure that the retry recovers renders the screen straight away', async () => {
    let calls = 0;
    const s = lazyScreen(async () => { calls++; if (calls === 1) throw new Error('flaky'); return { Screen: () => <b>ok</b> }; }, m => m.Screen);
    expect(await html(<s.Component />)).toContain('<b>ok</b>');
    expect(calls).toBe(2);
  });
});

describe('M-6: turning "Show all features" off queues no memos', () => {
  it('every department already open by progress is marked announced', () => {
    const c = baselineUnlocks({ ...newCompany('review-show'), counters: { ...newCompany('review-show').counters, raids: 2 }, seen: ['orientation', 'forks', 'cards'] });
    const on = setShowAllFeatures(c, true);
    const d = on.dungeons[0]!;
    const progressed: CompanyState = { ...on, dungeons: Array.from({ length: 4 }, (_, i) => ({ ...d, n: i + 1, cleared: i < 3 })) };
    expect(pendingAnnouncements(progressed)).toEqual([]);
    const off = setShowAllFeatures(progressed, false);
    expect(pendingAnnouncements(off)).toEqual([]);
    expect(isUnlocked(off, 'temp_agency')).toBe(true);
    expect(isUnlocked(off, 'directors')).toBe(false);
    // A department that opens later still gets its memo.
    const later: CompanyState = { ...off, dungeons: [...off.dungeons.map(x => ({ ...x, cleared: true })), { ...d, n: 5, cleared: false }] };
    expect(pendingAnnouncements(later)).toEqual(expect.arrayContaining(['room_levels', 'directors']));
  });
});
