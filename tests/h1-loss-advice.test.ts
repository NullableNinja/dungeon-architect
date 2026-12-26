// H1 (20261226-claude-h1-009, the lead's ruling): the loss fix is the action that improves the odds of the next raid
// most per gold. Q1 (preview 6bfdf15): every loss at D1's Champion offered "Hire a monster · 50 → 54 → 57 → 61 gold",
// and four hires never moved the odds. A fix that leaves the odds where they are never outranks one that moves them.
// @ts-ignore -- Node built-ins for the fixtures; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getStronger, nextRaidOdds, oddsBand } from '../src/v04/engine/advice';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { dismissOutcome } from '../src/v04/engine/raid';
import { decodeSave } from '../src/v04/engine/save';
import { playRaid } from '../src/v04/engine/simulate';
import type { CompanyState } from '../src/v04/engine/company';

const value = (o: { win: number; worn: number } | null | undefined) => (o ? o.win + o.worn / 100 : -1);
/** Loss states: the first losses of a fresh company that takes each top fix, and the golden saves waiting on a loss. */
function lossStates(): { label: string; c: CompanyState; n: number }[] {
  const out: { label: string; c: CompanyState; n: number }[] = [];
  let c = newPlayerCompany('q1-baseline');
  for (let k = 0; k < 14 && out.length < 8 && !c.dungeons[0]!.cleared; k++) {
    const r = playRaid(c, 1); c = r.company;
    if (!r.won) { out.push({ label: `fresh loss ${k + 1}`, c, n: 1 }); const top = getStronger(c, 1)[0]; if (top && top.kind !== 'replay') c = top.apply(c); }
    c = dismissOutcome(c);
  }
  for (const f of ['3h', '8h']) { const s = decodeSave(readFileSync(`tests/fixtures/saves/${f}.json`, 'utf8'))!; if (s.lastOutcome && !s.lastOutcome.won) out.push({ label: f, c: s, n: s.lastOutcome.dungeon }); }
  return out;
}

describe('the loss fix moves the odds most', () => {
  const states = lossStates();
  it('there are loss states to check', () => expect(states.length).toBeGreaterThanOrEqual(3));
  it.each(states.map(s => [s.label, s] as const))('%s: no listed fix lifts the odds band or the odds more than the top one, unless the top one lifts the band', (_l, { c, n }) => {
    const base = nextRaidOdds(c, n)!;
    const rows = getStronger(c, n).filter(a => a.kind !== 'replay');
    if (rows.length < 2) return;
    const odds = rows.map(a => nextRaidOdds(a.apply(c), n));
    const topBand = oddsBand(odds[0]!.win) > oddsBand(base.win);
    for (let i = 1; i < rows.length; i++) {
      if (oddsBand(odds[i]!.win) > oddsBand(base.win)) expect(topBand, `${rows[i]!.title} lifts the band, ${rows[0]!.title} does not`).toBe(true);
      if (!topBand && value(odds[i]) > value(base) + 1e-9) expect(value(odds[0]), `${rows[0]!.title} must lift the odds if ${rows[i]!.title} does`).toBeGreaterThan(value(base));
    }
  });
  it('Q1\'s wall: once the free hires are gone, a paid hire that leaves the odds unchanged is not the top fix', () => {
    for (const { c, n } of states.filter(s => s.label.startsWith('fresh'))) {
      const top = getStronger(c, n)[0];
      if (top?.kind !== 'hire' || !top.cost) continue;
      expect(value(nextRaidOdds(top.apply(c), n))).toBeGreaterThan(value(nextRaidOdds(c, n)));
    }
  });
});
