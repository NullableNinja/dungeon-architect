// @ts-ignore -- Node built-in
import { readFileSync, appendFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { decodeSave } from '../../src/v04/engine/save';
import { claimIncome, pendingIncome } from '../../src/v04/engine/dungeon';
import { addXp } from '../../src/v04/engine/actions';
import { awaySummary, collectAll } from '../../src/v04/engine/away';
import { ensureDaily } from '../../src/v04/engine/daily';

declare const process: { env: Record<string, string | undefined> };
const out = (...a: unknown[]) => appendFileSync(process.env.REX_OUT ?? '/tmp/rex-clock.out', JSON.stringify(a) + '\n');
const H = 3_600_000, D = 24 * H;

describe.skipIf(!process.env.REX_PROBES)('Rex clock probes', () => {
  it('C1 fast clock, Collect all, clock corrected: what the UI paths pay afterwards', () => {
    const T0 = Date.UTC(2026, 11, 24, 12);
    let c = decodeSave(readFileSync('tests/fixtures/saves/8h.json', 'utf8'));
    c = { ...c, dungeons: c.dungeons.map(d => ({ ...d, lastClaim: T0 })) };
    const sup = c.dungeons.filter(d => d.manager).map(d => d.n);
    // The device clock is a year ahead for one session: Collect all (the haul sheet) pays one cap.
    c = collectAll(c, T0 + 365 * D);
    // Clock corrected. Two days later (real time): what does the player see?
    const later = T0 + 2 * D;
    const s = awaySummary(c, later);
    const perDungeon = sup.map(n => pendingIncome(c, c.dungeons.find(d => d.n === n)!, later).hours);
    out('C1 after correction, +2 d real time', { collectAllShown: s.dungeons.length > 0, hoursPerDungeon: perDungeon, frozenUntil: new Date(c.dungeons.find(d => d.manager)!.lastClaim).toISOString() });
    // The only fix in the UI: open each supervisor drawer and tap the zero Collect (enabled because lastClaim > now).
    let fixed = c;
    for (const n of sup) fixed = claimIncome(fixed, n, later, addXp);
    const after = sup.map(n => pendingIncome(fixed, fixed.dungeons.find(d => d.n === n)!, later + 6 * H).hours);
    const without = sup.map(n => pendingIncome(c, c.dungeons.find(d => d.n === n)!, later + 6 * H).hours);
    out('C1 6 h later: hours banked with the zero-Collect taps vs without', { with: after, without });
    // Daily briefing: rolled on the fast date, then the date goes back.
    let d = ensureDaily(c, '2027-12-24');
    d = ensureDaily(d, '2026-12-26');
    out('C1 daily after correction', { stored: d.daily?.date, rerolled: d.daily?.date === '2026-12-26' });
  });
});

describe.skipIf(!process.env.REX_PROBES)('Rex save envelope probes', () => {
  it('S1 a single null currency (NaN or Infinity written by JSON) refuses the whole save', () => {
    const env = JSON.parse(readFileSync('tests/fixtures/saves/20h.json', 'utf8'));
    for (const [field, value] of [['gold', null], ['souls', null], ['gold', -1], ['rank', 0], ['bones', null], ['gems', null]] as const) {
      const e = JSON.parse(JSON.stringify(env)); e.company[field] = value;
      let result: string;
      try { const c = decodeSave(JSON.stringify(e)); result = `loads (${field}=${(c as never as Record<string, unknown>)[field]})`; } catch (x) { result = `REFUSED: ${(x as Error).message}`; }
      out('S1', `${field}=${JSON.stringify(value)}`, result);
    }
    out('S1 JSON of NaN/Infinity', JSON.stringify({ a: Number.NaN, b: Number.POSITIVE_INFINITY }));
  });
});
