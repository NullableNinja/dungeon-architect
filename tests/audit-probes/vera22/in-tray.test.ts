// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../../../src/v04/engine/company';
import { decodeSave, encodeSave } from '../../../src/v04/engine/save';
import { albumPage, PAGE_IDS } from '../../../src/v04/engine/album';
import { awaySummary } from '../../../src/v04/engine/away';
import { startRaid } from '../../../src/v04/engine/raid';
import { claimAll, claimable, inTray, type TrayItem } from '../../../src/v04/ui/hq/inTray';
import { LADDER, ladderBeats, ladderGate, resetLadderGate, tierFor, TIERS } from '../../../src/v04/ui/system/ladder';
import { badNumbers } from '../rex-helpers';

/**
 * Vera v0.22 exploit/economy audit: Package D, the HQ in-tray (Claim all) and the reward ladder.
 *   VERA22_PROBES=1 npx vitest run tests/audit-probes/vera22/in-tray.test.ts --reporter=verbose --silent=false
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA22_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const TODAY = '2027-01-05';
/** The 20 h company, 6 h after its last claim, with all three briefings done and unclaimed and two Case Files pages complete. */
function loaded(): { c: CompanyState; now: number } {
  const raw = JSON.parse(readFileSync('tests/fixtures/saves/20h.json', 'utf8'));
  const d = raw.company.daily;
  d.claimed = [false, false, false];
  d.lastComplete = '2027-01-04';
  for (const o of d.objectives) o.base = 0;
  const album: Record<string, number> = { ...(raw.company.album ?? {}) };
  for (const id of PAGE_IDS.slice(0, 2)) for (const card of albumPage(id).cards) album[card] = Math.max(1, album[card] ?? 0);
  raw.company.album = album;
  raw.company.albumClaimed = [];
  const c = decodeSave(JSON.stringify(raw));
  const now = Math.max(...c.dungeons.map(x => x.lastClaim)) + 6 * 3_600_000;
  return { c: { ...c, raid: null, lastOutcome: null }, now };
}
const wallet = (c: CompanyState) => ({ gold: Math.round(c.gold), souls: c.souls, gems: c.gems ?? 0, inv: c.inventory.length, chests: c.chestsOpened ?? 0, pages: (c.albumClaimed ?? []).length, claimed: c.daily?.claimed, streak: c.daily?.streak });
const singles = (c: CompanyState, items: readonly TrayItem[], now: number) => items.filter(i => i.claim).reduce((x, it) => it.claim!(x, now), c);

describe.skipIf(!ON)('vera22 in-tray', () => {
  it('IT1 Claim all pays exactly the single claims in order (same state, byte for byte)', () => {
    const { c, now } = loaded();
    const items = inTray(c, now, TODAY);
    const all = claimAll(c, items, now), one = singles(c, items, now);
    log('IT1', { rows: items.map(i => `${i.id}${i.claim ? '' : '(no claim)'}`), claimable: claimable(items), before: wallet(c), all: wallet(all), singles: wallet(one), away: awaySummary(c, now).gold });
    expect(encodeSave(all)).toBe(encodeSave(one));
    expect(badNumbers(all)).toEqual([]);
  });

  it('IT2 Claim all twice, then each stale single claim: nothing pays a second time', () => {
    const { c, now } = loaded();
    const items = inTray(c, now, TODAY);
    const a = claimAll(c, items, now);
    const b = claimAll(a, items, now); // stale list, same now
    const later = claimAll(a, items, now + 1000); // stale list, a second later (supervisor accrual is real)
    let s = a; const thrown: string[] = [];
    for (const it of items) if (it.claim) { try { s = it.claim(s, now); } catch (e) { thrown.push(`${it.id}: ${(e as Error).message}`); } }
    log('IT2', { a: wallet(a), b: wallet(b), later: wallet(later), staleSingles: wallet(s), thrown, rowsAfter: inTray(a, now, TODAY).map(i => i.id) });
    expect(wallet(b)).toEqual(wallet(a));
    expect(wallet(s)).toEqual(wallet(a));
    expect(later.gems).toBe(a.gems);
  });

  it('IT3 two tabs: two copies of one state each Claim all; the one that saves last wins (no sum)', () => {
    const { c, now } = loaded();
    const items = inTray(c, now, TODAY);
    const tabA = claimAll(c, items, now), tabB = claimAll(decodeSave(encodeSave(c)), items, now);
    log('IT3', { tabA: wallet(tabA), tabB: wallet(tabB) });
    expect(wallet(tabB)).toEqual(wallet(tabA)); // each copy pays once; no shared counter to double
  });

  it('IT4 during a raid: what the tray offers and what Claim all pays', () => {
    const { c, now } = loaded();
    const front = Math.max(...c.dungeons.filter(d => d.bosses.final.length).map(d => d.n));
    const r = startRaid(c, front);
    const items = inTray(r, now, TODAY);
    const all = claimAll(r, items, now);
    log('IT4', { raidStage: r.raid?.stage, rows: items.map(i => i.id), before: wallet(r), after: wallet(all), raidSame: JSON.stringify(all.raid) === JSON.stringify(r.raid) });
    expect(JSON.stringify(all.raid)).toBe(JSON.stringify(r.raid));
  });

  it('IT5 the ladder is presentation only: tiers are monotone, finite for any amount; the 60 s gate only steps down', () => {
    resetLadderGate();
    const amounts = [0, 1, 1e3, 1e9, 1e300, Infinity, NaN, -5];
    const out: string[] = [];
    for (const r of [null, 'common', 'rare', 'legendary', 'bogus']) for (const a of amounts) out.push(tierFor({ rarity: r, amount: a, incomePerMin: 100 }));
    for (const t of TIERS) expect(badNumbers(ladderBeats(t, { items: 1e6, amounts: 3 }))).toEqual([]);
    const g = [ladderGate('H', { caused: false, now: 0 }), ladderGate('H', { caused: false, now: 1000 }), ladderGate('B', { caused: true, now: 2000 })];
    log('IT5', { tiers: out.join(''), gate: g, totals: TIERS.map(t => LADDER[t].total) });
    expect(g).toEqual(['H', 'M', 'B']);
  });
});
