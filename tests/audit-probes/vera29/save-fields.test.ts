// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../../../src/v04/engine/company';
import { decodeSave, encodeSave } from '../../../src/v04/engine/save';
import { acceptReview, chestSoulsAt, chestsReady, claimStarChest, reviewsDue, starParties, STAR_IDS } from '../../../src/v04/engine/stars';
import { openEnvelope } from '../../../src/v04/engine/pettyCash';
import { clockOut, startOvertime, startTakeover, takeoverRoll, ticketsAt, takeoverBlock, overtimeBlock } from '../../../src/v04/engine/projects';
import { investorBuyout } from '../../../src/v04/engine/buyout';
import { repairActiveStreak, streakPct } from '../../../src/v04/engine/activeStreak';
import { badNumbers } from '../rex-helpers';

/**
 * Vera v0.29: hostile values in the save fields added since v0.22 (stars, projects, pettyCash, activeStreak).
 *   VERA29_PROBES=1 npx vitest run tests/audit-probes/vera29/save-fields.test.ts --reporter=verbose --silent=false
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA29_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const raw = (f: string) => readFileSync(`tests/fixtures/saves/${f}`, 'utf8') as string;
/** A save code with `edit` applied to its company JSON (what a hand-edited code imports as). */
const forged = (f: string, edit: (j: Record<string, any>) => void): CompanyState => { const j = JSON.parse(raw(f)); edit(j.company); return decodeSave(JSON.stringify(j)); };
const fullBook = (n: number) => ({ p: Object.fromEntries(Array.from({ length: starParties(n) }, (_, k) => [String(k + 1), [...STAR_IDS]])) });

describe.skipIf(!ON)('vera29 hostile save fields', () => {
  it('SF1 a star page for a dungeon that does not exist survives repair; its chests pay souls by that depth (Infinity past ~D3200)', () => {
    const rows: Record<string, unknown> = {};
    for (const n of [50, 1000, 5000]) {
      const c = forged('20h.json', j => { j.raid = null; j.lastOutcome = null; j.stars = { d: { [String(n)]: fullBook(n) } }; });
      const exists = c.dungeons.some(d => d.n === n);
      const ready = chestsReady(c, n), due = reviewsDue(c, n);
      let x = c, souls0 = c.souls, err: string | null = null;
      try { for (let k = 0; k < ready; k++) x = claimStarChest(x, n).company; for (let k = 0; k < due; k++) x = acceptReview(x, n, (['desk', 'pay', 'permit'] as const)[k]!).company; } catch (e) { err = (e as Error).message; }
      const back = decodeSave(encodeSave(x));
      rows[n] = { exists, kept: !!c.stars?.d[String(n)], ready, due, soulsGained: x.souls - souls0, chestSouls2: chestSoulsAt(n, 2), soulsAfterReload: back.souls, inv: x.inventory.length - c.inventory.length, bad: badNumbers(x).slice(0, 3), err };
    }
    log('SF1', rows);
    expect(rows[5000]).toBeTruthy();
  });

  it('SF2 a forged Petty Cash envelope pays whatever it says (past the gold ceiling 1e100), once', () => {
    const env = [{ tier: 'large', gold: 1e300 }, { tier: 'large', gold: 1e300 }, { tier: 'large', gold: 1e300 }];
    const c = forged('20h.json', j => { j.pettyCash = { pending: { key: 'x', pot: 1, envelopes: env } }; });
    const x = openEnvelope(c, 0);
    log('SF2', { kept: !!c.pettyCash?.pending, gold: x.gold, afterReload: decodeSave(encodeSave(x)).gold, again: openEnvelope(x, 0).gold === x.gold });
  });

  it('SF3 Projects: forged tickets clamp to 3; a forged ticket day far in the future stops the refill; a forged run with maxHp 1 / 100 crates', () => {
    const now = Date.UTC(2026, 11, 26);
    const big = forged('20h.json', j => { j.raid = null; j.projects = { tickets: { approval: 1e9, shift: -5, day: 1e9 } }; });
    const tk = forged('20h.json', j => { j.raid = null; j.projects = { tickets: { approval: 1, shift: 1, day: 0 } }; });
    const t = startTakeover(tk, now);
    const rigged = decodeSave(encodeSave({ ...t, projects: { ...t.projects!, takeover: { ...t.projects!.takeover!, maxHp: 1 } } }));
    const rolled = takeoverRoll(takeoverRoll(rigged));
    const o = startOvertime(tk, now);
    const bankRigged = decodeSave(encodeSave({ ...o, projects: { ...o.projects!, overtime: { ...o.projects!.overtime!, bank: { souls: 1e300, bones: 1e300, crates: 1e9 } } } }));
    const paid = clockOut(bankRigged);
    log('SF3', {
      tickets: big.projects!.tickets, ticketsIn1Year: ticketsAt(big, now + 365 * 86_400_000),
      rigged: { maxHp: rigged.projects!.takeover!.maxHp, milestones: rolled.projects!.takeover!.milestones, done: !!rolled.projects!.takeover!.done, items: rolled.inventory.length - t.inventory.length },
      overtimeBank: bankRigged.projects!.overtime!.bank, souls: paid.souls, items: paid.inventory.length - o.inventory.length,
    });
    expect(big.projects!.tickets.approval).toBeLessThanOrEqual(3);
  });

  it('SF4 a Takeover in progress across an Investor Buyout: the run points at a dungeon the new run does not have', () => {
    const now = Date.UTC(2026, 11, 26);
    const c = forged('20h.json', j => { j.raid = null; j.lastOutcome = null; });
    const t = takeoverRoll(startTakeover(c, now));
    let sold: CompanyState | null = null, err: string | null = null;
    try { sold = investorBuyout(t, now); } catch (e) { err = (e as Error).message; }
    let rollErr: string | null = null, out: string | null = null;
    if (sold) { try { takeoverRoll(sold); } catch (e) { rollErr = (e as Error).message; } out = JSON.stringify({ tb: takeoverBlock(sold, now), ob: overtimeBlock(sold, now) }); }
    log('SF4', { buyoutErr: err, keptRun: !!sold?.projects?.takeover, n: sold?.projects?.takeover?.n, dungeons: sold?.dungeons.length, rollErr, blocks: out });
  });

  it('SF5 activeStreak: hostile values clamp to 0..5%', () => {
    log('SF5', { huge: streakPct({ activeStreak: repairActiveStreak({ since: 0, at: 1e15 }) }), bad: repairActiveStreak({ since: 5, at: 1 }), nan: repairActiveStreak({ since: NaN, at: 1 }) });
    expect(streakPct({ activeStreak: repairActiveStreak({ since: 0, at: 1e15 }) })).toBe(5);
  });
});
