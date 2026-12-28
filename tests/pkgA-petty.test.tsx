// @vitest-environment jsdom
// Petty Cash (Tommy's decision 2026-12-25): the envelope after about 1 in 6 frontier raid wins. Odds, pity,
// determinism, never lost, never bought, and the statement's envelopes (the ladder before the pick, Auto-continue).
import { act as reactAct } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { createRng } from '../src/engine/rng';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dismissOutcome, finishRaid, startRaid, abandonRaid, type RaidState } from '../src/v04/engine/raid';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { PETTY_CASH, autoPick, dealEnvelopes, openEnvelope, pettyCashDue, prizeDraw, repairPettyCash, settlePettyCash } from '../src/v04/engine/pettyCash';
import { DungeonsScreen } from '../src/v04/ui/DungeonsScreen';
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { arrange } from '../src/v04/engine/simulate';
import { prefetchStatement } from '../src/v04/ui/DungeonsScreen'; // the Quarterly Statement is a lazy chunk (bundle budget)
import { Outcome } from '../src/v04/ui/results/Statement';
beforeAll(async () => { await prefetchStatement(); }); // loaded once, it renders synchronously as before

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Win frontier raids until one leaves envelopes (deterministic for the seed). The 8 h golden company: frontier D6. */
const golden = () => decodeSave(readFileSync('tests/fixtures/saves/8h.json', 'utf8'));
function winWithEnvelope(seed: string): CompanyState {
  let c: CompanyState = { ...golden(), seed, raid: null, lastOutcome: null };
  for (let i = 0; i < 60; i++) {
    const n = c.dungeons.at(-1)!.n;
    c = finishRaid(startRaid(arrange(dismissOutcome(c), n), n), true);
    if (c.lastOutcome?.pettyCash) return c;
  }
  throw new Error('no envelope in 60 wins');
}

describe('the prize table and the draw', () => {
  it('the odds sum to 1: 5% nothing, 60% small, 28% medium, 7% large; prizes 5% / 12% / 35% of the pot', () => {
    expect(PETTY_CASH.table.reduce((t, r) => t + r.p, 0)).toBeCloseTo(1, 10);
    expect(PETTY_CASH.table.map(r => [r.id, r.p, r.value])).toEqual([['blank', 0.05, 0], ['small', 0.6, 0.05], ['medium', 0.28, 0.12], ['large', 0.07, 0.35]]);
  });
  it('prizeDraw follows the odds (20,000 draws) and never draws the pity row', () => {
    const rng = createRng('petty-odds', 'x');
    const count: Record<string, number> = {};
    for (let i = 0; i < 20_000; i++) { const r = prizeDraw(rng, PETTY_CASH.table); count[r.id] = (count[r.id] ?? 0) + 1; }
    for (const r of PETTY_CASH.table) expect(Math.abs(count[r.id]! / 20_000 - r.p)).toBeLessThan(0.012);
    for (let i = 0; i < 2_000; i++) expect(prizeDraw(rng, PETTY_CASH.table, 'blank').id).not.toBe('blank');
  });
  it('about 1 in 6 frontier wins from Dungeon 3 leave envelopes; never a loss, a Leave, a replay, a division raid or D1–D2', () => {
    let due = 0;
    const c = newCompany('petty-rate');
    for (let i = 0; i < 3_000; i++) if (pettyCashDue({ ...startRaid(c, 1).raid!, dungeon: 3, seed: `petty-rate:raid:${i}` }, true, false)) due++;
    expect(due / 3_000).toBeGreaterThan(0.14);
    expect(due / 3_000).toBeLessThan(0.19);
    const r = { ...startRaid(c, 1).raid!, dungeon: 3 };
    const seeded = Array.from({ length: 200 }, (_, i) => ({ ...r, seed: `s:${i}` } as RaidState)).find(x => pettyCashDue(x, true, false))!;
    expect(pettyCashDue(seeded, false, false)).toBe(false);
    expect(pettyCashDue(seeded, true, true)).toBe(false);
    expect(pettyCashDue({ ...seeded, replay: true }, true, false)).toBe(false);
    expect(pettyCashDue({ ...seeded, division: 'postal' } as RaidState, true, false)).toBe(false);
    expect(abandonRaid(startRaid(c, 1)).lastOutcome!.pettyCash).toBeUndefined();
    // D1 and D2 never deal envelopes (doc 44 tuning: they keep their designed first hours)
    expect(PETTY_CASH.fromDungeon).toBe(3);
    expect(pettyCashDue({ ...seeded, dungeon: 2 }, true, false)).toBe(false);
  });
  it('is deterministic from the company seed and the raid number (a reload deals the same envelopes)', () => {
    const a = winWithEnvelope('petty-det'), b = winWithEnvelope('petty-det');
    expect(a.pettyCash).toEqual(b.pettyCash);
    const reloaded = decodeSave(encodeSave(a));
    expect(reloaded.pettyCash).toEqual(a.pettyCash);
    expect(autoPick('k1')).toBe(autoPick('k1'));
  });
});

describe('opening, pity and never lost', () => {
  it('a pick pays its envelope\u2019s gold, free; the set is filed and cannot be opened twice', () => {
    const c = winWithEnvelope('petty-open');
    const env = c.pettyCash!.pending!.envelopes;
    const opened = openEnvelope(c, 2);
    expect(opened.gold).toBe(c.gold + env[2]!.gold);
    expect(opened.gems).toBe(c.gems);
    expect(opened.pettyCash!.pending).toBeUndefined();
    expect(opened.pettyCash!.last).toMatchObject({ pick: 2, by: 'hand' });
    expect(openEnvelope(opened, 0)).toBe(opened); // no extra picks
  });
  it('never two blanks in a row: after a blank, no envelope holds a blank', () => {
    const r = startRaid(newCompany('petty-pity'), 1).raid!;
    for (let i = 0; i < 400; i++) for (const e of dealEnvelopes({ ...r, seed: `pity:${i}` }, 1000, true)) expect(e.tier).not.toBe('blank');
    // and a blank does turn up without the pity flag
    expect(Array.from({ length: 400 }, (_, i) => dealEnvelopes({ ...r, seed: `pity:${i}` }, 1000, false)).flat().some(e => e.tier === 'blank')).toBe(true);
  });
  it('an unopened envelope opens by itself (the next raid\u2019s start or end) and is never lost', () => {
    const c = winWithEnvelope('petty-lost');
    const settled = settlePettyCash(c);
    expect(settled.gold).toBe(c.gold + c.pettyCash!.pending!.envelopes[autoPick(c.pettyCash!.pending!.key)]!.gold);
    expect(settled.pettyCash!.last!.by).toBe('auto');
    // the bar's Defend skips the statement: the next raid's end opens it
    const next = finishRaid(startRaid(dismissOutcome(c), c.lastOutcome!.dungeon), false);
    expect(next.pettyCash!.last!.key).toBe(c.pettyCash!.pending!.key);
    expect(next.pettyCash!.paid).toBeGreaterThanOrEqual(c.pettyCash!.paid ?? 0);
  });
  it('repair keeps a well-formed state and drops junk', () => {
    expect(repairPettyCash(null)).toBeUndefined();
    expect(repairPettyCash({ pending: { key: 'k', envelopes: [{ tier: 'small', gold: 3 }] } })).toBeUndefined();
    expect(repairPettyCash({ pending: { key: 'k', pot: 10, envelopes: [{ tier: 'small', gold: 3.6 }, { tier: 'large', gold: 9 }, { tier: 'blank', gold: 0 }] }, blank: true, paid: 5 }))
      .toEqual({ pending: { key: 'k', pot: 10, envelopes: [{ tier: 'small', gold: 3 }, { tier: 'large', gold: 9 }, { tier: 'blank', gold: 0 }] }, blank: true, paid: 5 });
  });
});

describe('the envelopes on the statement', () => {
  // S5, the raid-won moment: a won raid shows a banner whose tap opens the statement; the envelopes are on the statement
  const html = (c: CompanyState, autopilot: 'off' | 'continue' = 'off') => renderToStaticMarkup(<Outcome company={c} act={() => {}} openStations={() => {}} autopilot={autopilot} onAutopilot={() => {}} />);
  it('shows the ladder before the pick and three face-down envelopes; nothing to buy', () => {
    const c = winWithEnvelope('petty-ui');
    const out = html(c);
    expect(out).toContain('data-petty="waiting"');
    expect(out).toMatch(/Large<\/b> 7%.*Medium<\/b> 28%.*Small<\/b> 60%.*Nothing<\/b> 5%/);
    expect(out.match(/class="pa-env"/g)?.length).toBe(3);
    expect(out).not.toMatch(/gems? to|buy|watch an ad|extra pick/i);
  });
  it('under Auto-continue it is picked at once, and Next raid never waits for it', () => {
    const c = winWithEnvelope('petty-auto');
    let now = c;
    const host = document.createElement('div'); document.body.append(host);
    const root = createRoot(host);
    const act = (fn: (x: CompanyState) => CompanyState) => { now = fn(now); };
    reactAct(() => { root.render(<DungeonsScreen company={c} act={act} speed={1} onSpeed={() => {}} autopilot="continue" />); });
    expect(now.pettyCash!.pending).toBeUndefined();
    expect(now.pettyCash!.last!.by).toBe('auto');
    reactAct(() => root.unmount()); host.remove();
    // Next raid with the envelope still unopened: it opens by itself first
    const next = startRaid(settlePettyCash(dismissOutcome(c)), c.lastOutcome!.dungeon);
    expect(next.pettyCash!.pending).toBeUndefined();
  });
});
