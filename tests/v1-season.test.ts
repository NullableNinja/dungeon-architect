// E3c · seasons (doc 72 §8–§9, doc 73 §11): the 7-week calendar, the clock guard, Merit and the 30-tier pass, the
// All-Hands finale, and the season album in the Binder with Swap.
import { describe, expect, it } from 'vitest';
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { createRng } from '../src/engine/rng';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import {
  ALBUM, ALBUM_SIZE, ANCHOR_DAY, EXECUTIVE_AVAILABLE, PASS, SEASON_THEMES as SEASONS, ackFinale, albumOf, claimAllTiers, claimExecutiveTier, claimTier,
  dateKeyOf, dayOfWeek, drawSticker, executiveReward, expediteTakings, finaleDay, getSeason, isFrozen, localDayNumber, openSwagBag,
  pageDone, pageOf, payrollReward, repairSeason, seasonAddMerit, seasonEndDay, seasonOnTrackStep, seasonStartDay, seasonPlan as weekPlan,
  seasonTick, starOf, swapFor, swapPrice, tierOf, tradeInDuplicates, weekIndex, withSeason, type SeasonState,
} from '../src/v04/engine/liveEvents/season';
import { newLiveEvents, weekPlan as e3WeekPlan } from '../src/v04/engine/liveEvents';

const day = (k: string) => localDayNumber(k);
const S1 = seasonStartDay(1);
/** A company whose live events have started (seasons ride on E3's slice). */
const started = (c: CompanyState, d = S1 - 3): CompanyState => ({ ...c, liveEvents: newLiveEvents(d) });
const fresh = (): CompanyState => started(newCompany('season-test'));
/** E3 grants Swag Bags into `liveEvents.swag`; the Binder opens them. */
const seasonOnSwagBags = (c: CompanyState, _d: number, n: number): CompanyState => ({ ...c, liveEvents: { ...c.liveEvents!, swag: c.liveEvents!.swag + Math.floor(n) } });
const season = (c: CompanyState): SeasonState => getSeason(c)!;

/** The designer's reference (claude/live-events @ 09bd220, tools/sim/proposals/live-events/liveEvents.ts), verbatim logic. */
const H = ['shred_week', 'office_party', 'performance_review', 'budget_season'];
const ENC = [['office_party', 'shred_week'], ['performance_review', 'budget_season'], ['budget_season', 'office_party'], ['shred_week', 'performance_review']];
function referencePlan(week: number) {
  const season = Math.floor(week / 7); const sw = ((week % 7) + 7) % 7;
  const theme = ((season % 4) + 4) % 4;
  const headline = sw < 4 ? H[(sw + season) % 4] : sw < 6 ? ENC[theme]![sw - 4] : 'all_hands';
  const rng = createRng('live-events-calendar', `week:${week}`);
  const drillDay = 1 + Math.floor(rng.nextFloat() * 3); const drillHour = 12 + Math.floor(rng.nextFloat() * 10);
  const flashes: { id: string; day: number; hour: number; hours: number }[] = [{ id: 'fire_drill', day: drillDay, hour: drillHour, hours: 1 }];
  if (week % 2 === 0) flashes.push({ id: 'casual_friday', day: 4, hour: 18, hours: 48 });
  return { season: season + 1, seasonWeek: sw + 1, headline, flashes };
}

describe('the season calendar', () => {
  it('anchors week 0 on Monday 2026-12-28 local', () => {
    expect(day('2026-12-28')).toBe(ANCHOR_DAY);
    expect(weekIndex(day('2026-12-28'))).toBe(0);
    expect(weekIndex(day('2026-12-27'))).toBe(-1);
    expect(weekIndex(day('2027-01-03'))).toBe(0);
    expect(weekIndex(day('2027-01-04'))).toBe(1);
    expect(dayOfWeek(day('2026-12-28'))).toBe(0);
    expect(dayOfWeek(day('2027-01-03'))).toBe(6);
    expect(dateKeyOf(day('2027-02-14'))).toBe('2027-02-14');
    expect(Number.isNaN(day('garbage'))).toBe(true);
  });
  it('Season 1 runs 28 Dec – 14 Feb, and the finale is its last Sunday', () => {
    expect(dateKeyOf(seasonStartDay(1))).toBe('2026-12-28');
    expect(dateKeyOf(seasonEndDay(1))).toBe('2027-02-14');
    expect(dateKeyOf(finaleDay(1))).toBe('2027-02-14');
    expect(dayOfWeek(finaleDay(1))).toBe(6);
    expect(dateKeyOf(seasonStartDay(2))).toBe('2027-02-15');
  });
  it('matches the doc 72 §8.3 sample season week by week', () => {
    const rows = [0, 1, 2, 3, 4, 5, 6, 7].map(weekPlan);
    expect(rows.map(r => r.headline)).toEqual(['shred_week', 'office_party', 'performance_review', 'budget_season', 'office_party', 'shred_week', 'all_hands', 'office_party']);
    expect(rows.map(r => r.seasonWeek)).toEqual([1, 2, 3, 4, 5, 6, 7, 1]);
    expect(rows.map(r => r.encore)).toEqual([false, false, false, false, true, true, false, false]);
    expect(rows[6]!.finale).toBe(true);
    expect(rows.map(r => r.featuredPages)).toEqual([[0], [1], [2], [3, 0], [1], [2], [3], [0]]);
    expect(rows[0]!.seasonName).toBe('Onboarding Season');
    expect(rows[7]!.seasonId).toBe('restructuring');
    expect(rows[0]!.flashes.map(f => f.id)).toEqual(['fire_drill', 'casual_friday']);
    expect(rows[1]!.flashes.map(f => f.id)).toEqual(['fire_drill']);
  });
  it('is identical to the designer\'s weekPlan and E3\'s for 4 years from Season 1', () => {
    for (let w = 0; w < 220; w++) {
      const a = weekPlan(w), b = referencePlan(w);
      expect({ season: a.season, seasonWeek: a.seasonWeek, headline: a.headline, flashes: a.flashes }).toEqual(b);
      expect(e3WeekPlan(w).headline).toBe(a.headline);
    }
  });
  it('every season runs every headline at least once, its two encores, then the All-Hands', () => {
    for (let s = 1; s <= 8; s++) {
      const weeks = Array.from({ length: 7 }, (_, i) => weekPlan((s - 1) * 7 + i));
      expect(new Set(weeks.slice(0, 4).map(w => w.headline)).size).toBe(4);
      expect(weeks.slice(4, 6).map(w => w.headline)).toEqual([...SEASONS[(s - 1) % 4]!.encores]);
      expect(weeks[6]!.headline).toBe('all_hands');
      expect(weeks.every(w => w.season === s && w.seasonId === SEASONS[(s - 1) % 4]!.id)).toBe(true);
    }
  });
});

describe('Merit and the 30-tier pass', () => {
  it('does nothing before Season 1 or before live events have started', () => {
    const c = fresh(); const pre = day('2026-12-26');
    expect(seasonTick(c, pre, 0)).toBe(c);
    expect(seasonOnTrackStep(c, pre, 5)).toBe(c);
    const none = newCompany('no-events');
    expect(seasonTick(none, S1, 0)).toBe(none);
    expect(seasonOnTrackStep(none, S1, 5)).toBe(none);
    const s1 = seasonTick(c, S1, 0);
    expect(season(s1).season).toBe(1);
  });
  it('pays 40 Merit per track step, 100 a tier, capped at tier 30', () => {
    let c = seasonOnTrackStep(fresh(), S1, 5);
    expect(season(c).merit).toBe(200);
    expect(tierOf(season(c).merit)).toBe(2);
    c = seasonOnTrackStep(c, S1, 500);
    expect(season(c).merit).toBe(PASS.tiers * PASS.meritPerTier);
    expect(tierOf(season(c).merit)).toBe(30);
  });
  it('doubles Merit below the pace line of 6 tiers a week (catch-up, never pressure)', () => {
    const wk3 = S1 + 14; // season week 3: pace 12 tiers
    let c = seasonOnTrackStep(seasonTick(fresh(), S1, 0), wk3, 1);
    expect(season(c).merit).toBe(80);
    c = withSeason(c, { ...season(c), merit: 1200 });
    c = seasonOnTrackStep(c, wk3, 1);
    expect(season(c).merit).toBe(1240);
  });
  it('the clock guard freezes grants when the clock goes back, and loses nothing', () => {
    let c = seasonOnTrackStep(fresh(), S1 + 5, 1);
    expect(season(c).maxLocalDay).toBe(S1 + 5);
    const back = seasonOnTrackStep(c, S1 + 2, 10);
    expect(season(back).merit).toBe(season(c).merit);
    expect(isFrozen(back, S1 + 2)).toBe(true);
    expect(seasonTick(back, S1 + 2, 0)).toBe(back);
    c = seasonOnTrackStep(back, S1 + 5, 1);
    expect(season(c).merit).toBe(80);
    expect(isFrozen(c, S1 + 5)).toBe(false);
  });
  it('claims a reached Payroll tier once; unreached tiers and the Executive Track refuse', () => {
    let c = seasonOnTrackStep(fresh(), S1, 3); // tier 1
    expect(() => claimTier(c, 2, 0)).toThrow(/not reached/);
    const gems = c.gems;
    const r = claimTier(c, 1, 0);
    expect(r.company.gems).toBe(gems + 9);
    expect(() => claimTier(r.company, 1, 0)).toThrow(/Already/);
    expect(() => claimExecutiveTier(r.company, 1)).toThrow(/arrives with the app/);
    expect(EXECUTIVE_AVAILABLE).toBe(false);
    c = r.company;
    expect(season(c).executive).toBe(false);
  });
  it('the Payroll Track pays ~100 gems, 2 thirty-minute Expedites and one cosmetic; the Executive Track pays no gold', () => {
    const free = Array.from({ length: 30 }, (_, i) => payrollReward(i + 1));
    expect(free.reduce((t, r) => t + (r.kind === 'gems' ? r.n : 0), 0)).toBe(100);
    expect(free.filter(r => r.kind === 'expedite').map(r => (r as { minutes: number }).minutes)).toEqual([30, 30]);
    expect(free.filter(r => r.kind === 'cosmetic')).toHaveLength(1);
    const paid = Array.from({ length: 30 }, (_, i) => executiveReward(i + 1));
    expect(paid.reduce((t, r) => t + (r.kind === 'gems' ? r.n : 0), 0)).toBe(600);
    expect(paid.filter(r => r.kind === 'cosmetic')).toHaveLength(5);
    expect(paid.filter(r => r.kind === 'layout_slot')).toHaveLength(1);
    expect(paid.some(r => r.kind === 'expedite' || r.kind === 'crate')).toBe(false);
  });
  it('claim all pays all 30 tiers and grants the season nameplate', () => {
    const c = seasonOnTrackStep(fresh(), S1, 75);
    const r = claimAllTiers(c, 0);
    expect(r.paid).toHaveLength(30);
    expect(season(r.company).claimed).toHaveLength(30);
    expect(season(r.company).cosmetics).toContain('onboarding:nameplate');
    expect(r.company.inventory.length).toBeGreaterThan(c.inventory.length); // Supply Crates
  });
});

describe('the All-Hands finale and the season rollover', () => {
  it('on the last Sunday pays every reached unclaimed tier by itself and waits to show The Year in Review', () => {
    let c = seasonOnTrackStep(fresh(), S1, 10); // tier 4
    c = claimTier(c, 1, 0).company;
    const gems = c.gems;
    c = seasonTick(c, finaleDay(1) - 1, 0);
    expect(season(c).pendingFinale).toBeUndefined();
    c = seasonTick(c, finaleDay(1), 0);
    const f = season(c).pendingFinale!;
    expect(f).toMatchObject({ season: 1, seasonId: 'onboarding', tier: 4, autoClaimed: [2, 3, 4] });
    expect(c.gems).toBe(gems + 9); // tier 3 gems
    expect(season(c).finales).toEqual([1]);
    const again = seasonTick(c, finaleDay(1), 0);
    expect(season(again).finales).toEqual([1]);
    c = ackFinale(c);
    expect(season(c).pendingFinale).toBeUndefined();
  });
  it('the next Monday starts the pass again; albums, bags and Swap Points carry', () => {
    let c = seasonOnSwagBags(seasonOnTrackStep(fresh(), S1, 10), S1, 3);
    c = withSeason(c, { ...season(c), swapPoints: 17 });
    c = seasonTick(c, seasonStartDay(2), 0);
    const s = season(c);
    expect(s.season).toBe(2);
    expect(s.merit).toBe(0);
    expect(s.claimed).toEqual([]);
    expect(s.finales).toEqual([1]);
    expect(s.pendingFinale?.season).toBe(1);
    expect(c.liveEvents!.swag).toBe(3);
    expect(s.swapPoints).toBe(17 + 2 * 5); // the finale paid tiers 2 and 4 (+5 Swap Points each) by itself
  });
  it('a player away for a whole season still gets the old season\'s finale once', () => {
    let c = seasonOnTrackStep(fresh(), S1, 30);
    c = seasonTick(c, seasonStartDay(3) + 2, 0);
    expect(season(c).season).toBe(3);
    expect(season(c).finales).toEqual([1]);
    expect(season(c).pendingFinale?.autoClaimed).toHaveLength(12);
  });
});

describe('the season album in the Binder, with Swap', () => {
  const withBags = (n: number) => seasonOnSwagBags(seasonTick(fresh(), S1, 0), S1, n);
  it('has 4 pages of 9 with stars 1,1,1,2,2,3,3,4,5', () => {
    expect(ALBUM_SIZE).toBe(36);
    expect(Array.from({ length: 9 }, (_, i) => starOf(i))).toEqual([1, 1, 1, 2, 2, 3, 3, 4, 5]);
    expect(pageOf(35)).toBe(3);
  });
  it('a Swag Bag holds 3 stickers, is seeded (a reload never re-rolls) and refuses when empty', () => {
    const c = withBags(1);
    const a = openSwagBag(c, S1), b = openSwagBag(c, S1);
    expect(a.stickers).toHaveLength(3);
    expect(a.stickers).toEqual(b.stickers);
    expect(a.company.liveEvents!.swag).toBe(0);
    expect(season(a.company).bagsOpened).toBe(1);
    expect(albumOf(season(a.company), 'onboarding').have.reduce((x, y) => x + y, 0)).toBe(3);
    expect(() => openSwagBag(a.company, S1)).toThrow(/No Swag Bag/);
  });
  it('the featured page draws about ×2, and rarer stars less often', () => {
    const rng = createRng('album-odds'); const pages = [0, 0, 0, 0]; const stars = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 40_000; i++) { const s = drawSticker(rng, [1]); pages[pageOf(s)]!++; stars[starOf(s)]!++; }
    expect(pages[1]! / pages[0]!).toBeGreaterThan(1.85);
    expect(pages[1]! / pages[0]!).toBeLessThan(2.15);
    expect(stars[1]!).toBeGreaterThan(stars[2]!); expect(stars[4]!).toBeGreaterThan(stars[5]!);
  });
  it('trades duplicates for N★ points and swaps a chosen missing sticker for 10/15/22/32/45', () => {
    let c = withBags(0);
    const have = Array(36).fill(0); have[0] = 3; have[8] = 2; // two 1★ duplicates, one 5★ duplicate
    c = withSeason(c, { ...season(c), albums: { onboarding: { have, filed: [] } } });
    const t = tradeInDuplicates(c, 'onboarding');
    expect(t.points).toBe(2 * 1 + 1 * 5);
    expect(albumOf(season(t.company), 'onboarding').have[0]).toBe(1);
    expect([0, 3, 5, 7, 8].map(swapPrice)).toEqual([10, 15, 22, 32, 45]);
    expect(() => swapFor(t.company, 'onboarding', 1)).toThrow(/Not enough/);
    c = withSeason(t.company, { ...season(t.company), swapPoints: 50 });
    const r = swapFor(c, 'onboarding', 7);
    expect(season(r.company).swapPoints).toBe(18);
    expect(albumOf(season(r.company), 'onboarding').have[7]).toBe(1);
    expect(() => swapFor(r.company, 'onboarding', 7)).toThrow(/Already/);
  });
  it('a filed page pays 30 gems and a Supply Crate; the full album a Legendary Crate and the frame', () => {
    let c = withBags(0);
    const have = Array(36).fill(1); have[35] = 0;
    c = withSeason(c, { ...season(c), swapPoints: 100, albums: { onboarding: { have, filed: [0, 1, 2] } } });
    expect(pageDone(albumOf(season(c), 'onboarding'), 3)).toBe(false);
    const gems = c.gems, items = c.inventory.length;
    const r = swapFor(c, 'onboarding', 35);
    expect(r.prizes.map(p => (p.album ? 'album' : p.page))).toEqual([3, 'album']);
    expect(r.company.gems).toBe(gems + ALBUM.pageGems);
    expect(r.company.inventory.length).toBe(items + 2 + 4);
    expect(season(r.company).cosmetics).toContain('frame_new_hire');
    expect(albumOf(season(r.company), 'onboarding').done).toBe(true);
  });
  it('pacing: about 9.6 bags a week (a daily player) finishes the album in season weeks 4–7, never by luck alone', () => {
    const weeksTo: number[] = [];
    for (let seed = 0; seed < 20; seed++) {
      let c = seasonTick(started(newCompany(`pace-${seed}`)), S1, 0); let done = 0;
      for (let w = 0; w < 7 && !done; w++) {
        const d = S1 + 7 * w + 3;
        c = seasonOnSwagBags(c, d, w % 5 === 4 ? 10 : 9.6 > 9 + (w % 2) ? 10 : 9);
        while (c.liveEvents!.swag > 0) c = openSwagBag(c, d).company;
        c = tradeInDuplicates(c, 'onboarding').company;
        const missing = albumOf(season(c), 'onboarding').have.map((n, i) => (n ? -1 : i)).filter(i => i >= 0).sort((a, b) => starOf(b) - starOf(a));
        for (const i of missing) if (season(c).swapPoints >= swapPrice(i)) c = swapFor(c, 'onboarding', i).company;
        if (albumOf(season(c), 'onboarding').done) done = w + 1;
      }
      weeksTo.push(done || 99);
    }
    const sorted = [...weeksTo].sort((a, b) => a - b);
    expect(sorted[0]!).toBeGreaterThanOrEqual(3);
    expect(sorted[10]!).toBeGreaterThanOrEqual(4);
    expect(sorted[10]!).toBeLessThanOrEqual(7);
  });
});

describe('save repair and the Expedite', () => {
  it('repairs garbage to "never started" and clamps a hostile slice', () => {
    expect(repairSeason(undefined)).toBeUndefined();
    expect(repairSeason('x')).toBeUndefined();
    expect(repairSeason({ season: 1 })).toBeUndefined();
    const r = repairSeason({ maxLocalDay: S1, season: 1, merit: 1e12, claimed: [1, 1, 99, -3, 'x', 2], executive: true, claimedExec: [1], swapPoints: Infinity, albums: { onboarding: { have: [5, 'x', -1], filed: [0, 9] }, nope: {} }, cosmetics: [1, 'onboarding:nameplate'] })!;
    expect(r.merit).toBe(3000);
    expect(r.claimed).toEqual([1, 2, 30]);
    expect(r.executive).toBe(false);
    expect(r.claimedExec).toEqual([]);
    expect(r.swapPoints).toBe(0);
    expect(r.albums.onboarding!.have).toHaveLength(36);
    expect(r.albums.onboarding!.have.slice(0, 3)).toEqual([5, 0, 0]);
    expect(r.albums.onboarding!.filed).toEqual([0, 3]);
    expect(Object.keys(r.albums)).toEqual(['onboarding']);
    expect(r.cosmetics).toEqual(['onboarding:nameplate']);
  });
  it('round-trips a real slice through repair unchanged', () => {
    let c = seasonOnSwagBags(seasonOnTrackStep(fresh(), S1, 12), S1, 4);
    c = openSwagBag(c, S1).company;
    c = seasonTick(c, finaleDay(1), 0);
    const s = season(c);
    expect(repairSeason(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('the 30-minute Expedite pays gold and souls from supervisors without touching their claim clocks', () => {
    const g = decodeSave(readFileSync('tests/fixtures/saves/8h.json', 'utf8'));
    const now = Math.max(...g.dungeons.map(d => d.lastClaim)) + 1000;
    const t = expediteTakings(g, 30, now);
    const h = expediteTakings(g, 60, now);
    expect(t.gold).toBeGreaterThan(0);
    expect(h.gold).toBeGreaterThanOrEqual(t.gold * 1.9);
    let c = seasonOnTrackStep(seasonTick(started(g), S1, now), S1, 25); // tier 10
    const before = c.dungeons.map(d => d.lastClaim);
    for (let i = 1; i <= 9; i++) c = claimTier(c, i, now).company;
    const gold = c.gold;
    c = claimTier(c, 10, now).company;
    expect(c.gold).toBe(gold + t.gold);
    expect(c.dungeons.map(d => d.lastClaim)).toEqual(before);
  });
  it('keeps every other field of the liveEvents slice', () => {
    const f = fresh(); const c = { ...f, liveEvents: { ...f.liveEvents!, bp: 12, instance: 'shred_week@0' } };
    const n = seasonOnTrackStep(c, S1, 1) as unknown as { liveEvents: Record<string, unknown> };
    expect(n.liveEvents.bp).toBe(12);
    expect(n.liveEvents.instance).toBe('shred_week@0');
  });
});
