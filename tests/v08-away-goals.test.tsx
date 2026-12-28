import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { addXp, hire, hirePrice } from '../src/v04/engine/actions';
import { albumPage } from '../src/v04/engine/album';
import { AWAY_MIN_HOURS, awaySummary, collectAll } from '../src/v04/engine/away';
import { shareMult } from '../src/v04/engine/buyout';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { claimIncome, newDungeon, pendingIncome, station } from '../src/v04/engine/dungeon';
import { freeClaims, longGoal, nextGoals, nowGoal, todayGoal } from '../src/v04/engine/goals';
import { AwaySheet, GoalsStrip } from '../src/v04/ui/AwayGoals';
import type { Act } from '../src/v04/ui/act';
import { V2_ACTIVE } from './econGate';
import { oldPrices } from './fixtures/oldPrices'; // S3: flatHires is live

const HOUR = 3_600_000;
const TODAY = '2026-12-23';
const act: Act = () => {};

/** Four cleared dungeons, each with a supervisor and two monsters at its Heart; last Collect at t = 0. */
function fourManaged(seed = 'v08-away'): CompanyState {
  let c = newCompany(seed, 0);
  c = { ...c, dungeons: [...c.dungeons, ...[2, 3, 4].map(n => newDungeon(c.seed, n, 0))] };
  c = { ...c, gold: 1_000_000 };
  while (c.monsters.length < 8) c = hire(c, 0);
  c = { ...c, gold: 0 };
  const uids = c.monsters.map(m => m.uid);
  c = { ...c, dungeons: c.dungeons.map(d => ({ ...d, rooms: Object.fromEntries(Object.keys(d.rooms).map(k => [k, []])), bosses: { mini: [], mid: [], final: [] } })) };
  for (const n of [1, 2, 3, 4]) c = station(c, n, { kind: 'boss', gate: 'final' }, uids.slice(2 * (n - 1), 2 * n));
  return { ...c, dungeons: c.dungeons.map((d, i) => ({ ...d, cleared: true, raidsWon: 5, manager: { level: 1 + 2 * i }, lastClaim: 0, staffAtClaim: 2 })) };
}

describe('v0.8 WP-05: While you were away and Collect all', () => {
  it('an 8-hour save across 4 dungeons is a meaningful haul whose totals equal the per-dungeon pendingIncome', () => {
    const c = fourManaged(), now = 8 * HOUR;
    const s = awaySummary(c, now);
    expect(s.meaningful).toBe(true);
    expect(s.dungeons.map(l => l.n)).toEqual([1, 2, 3, 4]);
    expect(s.awayHours).toBeCloseTo(8);
    const per = c.dungeons.map(d => pendingIncome(c, d, now));
    expect(s.gold).toBe(per.reduce((t, p) => t + Math.round(p.gold * shareMult(c)), 0));
    expect(s.souls).toBe(per.reduce((t, p) => t + p.souls, 0));
    expect(s.items).toBe(per.reduce((t, p) => t + p.items, 0));
    expect(s.gold).toBeGreaterThan(0);
    expect(s.gems).toBe(Math.floor(per.reduce((t, p) => t + p.gemDust, c.gemDust ?? 0) + 1e-9));
  });

  it('one Collect all banks every dungeon through claimIncome, exactly as the preview said', () => {
    const c = fourManaged(), now = 8 * HOUR;
    const s = awaySummary(c, now);
    const after = collectAll(c, now);
    expect(after.gold - c.gold).toBe(s.gold);
    expect(after.souls - c.souls).toBe(s.souls);
    expect((after.gems ?? 0) - (c.gems ?? 0)).toBe(s.gems);
    expect(after.inventory.length - c.inventory.length).toBe(s.items);
    expect(after.dungeons.every(d => d.lastClaim === now && d.claims === 1)).toBe(true);
    // Same as tapping Collect in each dungeon in turn (A-04 dust, A-07 staffing and A-08 gear seeds all apply).
    const manual = [1, 2, 3, 4].reduce((x, n) => claimIncome(x, n, now, addXp), c);
    expect(after).toEqual(manual);
    // Deterministic, and nothing is left to collect.
    expect(collectAll(c, now)).toEqual(after);
    expect(awaySummary(after, now).meaningful).toBe(false);
    expect(collectAll(after, now)).toBe(after);
  });

  it.skipIf(V2_ACTIVE)('applies share bonuses and A-07 staffing the way a single Collect does', () => {
    const base = fourManaged();
    const c = { ...base, shares: 5, dungeons: base.dungeons.map(d => (d.n === 2 ? { ...d, staffAtClaim: 0 } : d)) };
    const s = awaySummary(c, 8 * HOUR);
    expect(s.dungeons.find(l => l.n === 2)!.gold).toBe(Math.round(pendingIncome(c, c.dungeons[1]!, 8 * HOUR).gold * 1.1));
    expect(collectAll(c, 8 * HOUR).gold - c.gold).toBe(s.gold);
  });

  it('waits for 15 minutes away and for a supervisor', () => {
    const c = fourManaged();
    expect(awaySummary(c, 10 * 60_000).meaningful).toBe(false);
    expect(awaySummary(c, AWAY_MIN_HOURS * HOUR).meaningful).toBe(true);
    const unmanaged = newCompany('v08-none', 0);
    expect(awaySummary(unmanaged, 8 * HOUR)).toMatchObject({ meaningful: false, dungeons: [] });
    expect(collectAll(unmanaged, 8 * HOUR)).toBe(unmanaged);
  });

  it('says when supervisors have hit the offline cap', () => {
    const s = awaySummary(fourManaged(), 20 * HOUR);
    expect(s.capped).toBe(true);
    expect(s.hours).toBe(s.capHours);
  });

  it('renders the haul sheet with one Collect all and the reserved ×2 slot hidden', () => {
    const html = renderToStaticMarkup(<AwaySheet company={fourManaged()} act={act} open onClose={() => {}} now={8 * HOUR} />);
    expect(html).toContain('While you were away');
    expect(html.match(/>Collect all</g)?.length).toBe(1);
    expect(html).toMatch(/data-slot="double-haul" hidden=""/);
    // v0.34: under the GO bar sheets are dialogs but not modal (K1). H1 h1-032 (the lead, Q3's B2): the away sheet is
    // the exception, modal under every bar, so nothing behind it can act (GO's task is its own Collect all / Close).
    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
    expect(renderToStaticMarkup(<AwaySheet company={fourManaged()} act={act} open={false} onClose={() => {}} />)).toBe('');
  });
});

describe('v0.8 WP-11: goals ladder and one red-dot rule', () => {
  it('a new company shows a Now goal within one tap (a free hire)', () => {
    const c = newCompany('v08-goals', 0);
    const g = nextGoals(c, 0, TODAY);
    expect(g.now).toMatchObject({ id: 'free-hire', free: true, go: { tab: 'hire' } });
    expect(g.today).toMatchObject({ id: 'briefing', done: 0, total: 3, go: { briefing: true } });
    expect(g.long).toMatchObject({ id: 'clear:1', detail: '0/5 raids', go: { dungeon: 1 } });
  });

  it('Collect all is the Now goal once the haul is worth a sheet', () => {
    expect(nowGoal(fourManaged(), 8 * HOUR)).toMatchObject({ id: 'collect', free: true, go: { collect: true } });
    expect(nowGoal(fourManaged(), 5 * 60_000).id).not.toBe('collect');
  });

  it('otherwise Now is the cheapest affordable action, and names the gap when nothing is affordable', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    let c = newCompany('v08-now', 0);
    while (hirePrice(c) === 0) c = hire(c, 0);
    c = { ...c, attributes: { might: 1, grit: 1, hustle: 1, luck: 1, sorcery: 1 } }; // the free first level is taken
    const broke = nowGoal({ ...c, gold: 0 }, 0);
    expect(broke.id).toMatch(/^(upgrade|post):/);
    if (broke.id.startsWith('upgrade:')) expect(broke.detail).toMatch(/to go$/);
    const rich = nowGoal({ ...c, gold: 1_000_000, monsters: c.monsters }, 0);
    expect(rich.cost).toBeDefined();
    expect(rich.cost!).toBeLessThanOrEqual(1_000_000);
  });

  it('Today shows the Briefing and flags a finished objective as free', () => {
    const c = newCompany('v08-today', 0);
    const ready = { ...c, stats: { ...c.stats, raidsWon: 1 }, daily: { date: TODAY, objectives: [{ id: 'w', kind: 'win' as const, target: 1, base: 0 }], claimed: [false], streak: 0, lastComplete: null } };
    expect(todayGoal(ready, TODAY)).toMatchObject({ free: true, detail: '1 to claim', done: 0, total: 1 });
    expect(todayGoal(c, TODAY).free).toBe(false);
  });

  it('Long points at a finished Case Files page first', () => {
    const c = newCompany('v08-long', 0);
    const page = albumPage('special');
    const full = { ...c, album: Object.fromEntries(page.cards.map(id => [id, 1])) };
    expect(longGoal(full)).toMatchObject({ free: true, go: { tab: 'company' } });
  });

  it('red dots mean only something free to claim', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    const fresh = newCompany('v08-dots', 0);
    expect(freeClaims(fresh, 0, TODAY)).toEqual({ home: false, hire: true, company: false });
    let c = fresh;
    while (hirePrice(c) === 0) c = hire(c, 0);
    // Plenty of gold: hires, training and upgrades are affordable, but none of them is free.
    const rich = { ...c, gold: 10_000_000 };
    expect(freeClaims(rich, 0, TODAY)).toEqual({ home: false, hire: false, company: false });
    expect(freeClaims(fourManaged(), 8 * HOUR, TODAY).home).toBe(true);
    const page = albumPage('special');
    expect(freeClaims({ ...rich, album: Object.fromEntries(page.cards.map(id => [id, 1])) }, 0, TODAY).company).toBe(true);
  });

  it('renders three compact cells, each one tap', () => {
    // v0.8 rollout: all departments open (a fresh company shows no Today cell until the Briefing opens; see v08-unlocks).
    const html = renderToStaticMarkup(<GoalsStrip company={{ ...newCompany('v08-strip', 0), prefs: { autoEquip: true, showAllFeatures: true } }} act={act} onHome={() => {}} today={TODAY} now={0} />);
    expect(html.match(/class="v8-goal"/g)?.length).toBe(3);
    // v1.0 W4 R-049 / R-007: Now is the next-step helper's first row: the empty boss room before the free hire.
    // v1.0 UX pass 2 (readiness #7): nobody is idle on a fresh company, so Now says to move a guard in (one tap there)
    // H1, Q1-004: with a free hire waiting, Now hires in one tap (the hire guards the empty boss room).
    expect(html).toContain('Hire a monster for the Mini-boss room');
    expect(html).toContain('What should I do next?');
    expect(html).toContain('Briefing 0/3');
    expect(html).toContain('Clear Basement');
    // Posting staff is free, but it is not "something free to claim", so it earns no red dot (the WP-11 rule).
    expect(html).not.toContain('data-free="true"');
  });
});
