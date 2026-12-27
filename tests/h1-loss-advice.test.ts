// H1 (20261226-claude-h1-009, the lead's ruling): the loss fix is the action that improves the odds of the next raid
// most per gold. Q1 (preview 6bfdf15): every loss at D1's Champion offered "Hire a monster · 50 → 54 → 57 → 61 gold",
// and four hires never moved the odds. A fix that leaves the odds where they are never outranks one that moves them.
// @ts-ignore -- Node built-ins for the fixtures; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features';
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

// v0.36.1: the walkthrough (live) stages Dungeon 1 and softens its losses; this file plays the normal build, so it is pinned off.
beforeEach(() => { setFeature('intro', false); });
afterEach(() => { setFeature('intro', null); });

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

// H1 (20261226-claude-h1-010, the lead's rulings on Q1's second wall: D2 raid 1 lost 5 times with 40K gold unspent).
describe('D2: train the company, promote, the best fix first, the strength gap named', () => {
  /** A preview company (every switch on) that takes only the top fix after each loss, to its first D2 loss. */
  async function toD2Loss(seed = 'q1-baseline') {
    const { FEATURES, setFeature } = await import('../src/v04/engine/features');
    const { relocateSource, relocateTeam, staffAll } = await import('../src/v04/engine/staffing');
    for (const id of Object.keys(FEATURES) as (keyof typeof FEATURES)[]) setFeature(id, true);
    let c = newPlayerCompany(seed), tries = 0, firstLoss: CompanyState | null = null;
    for (let k = 0; k < 40; k++) {
      const n = c.dungeons.at(-1)!.n;
      if (n >= 3 || (n === 2 && c.dungeons[1]!.raidsWon > 0)) break;
      const from = relocateSource(c, n); if (from !== null) c = relocateTeam(c, from, n, 0);
      c = staffAll(c).company;
      const r = playRaid(c, n); c = r.company;
      if (n === 2) tries += 1;
      if (!r.won) { if (n === 2 && !firstLoss) firstLoss = c; const top = getStronger(c, n)[0]; if (top && top.kind !== 'replay') c = top.apply(c); }
      c = dismissOutcome(c);
    }
    for (const id of Object.keys(FEATURES) as (keyof typeof FEATURES)[]) setFeature(id, null);
    return { tries, won: (c.dungeons[1]?.raidsWon ?? 0) > 0, firstLoss };
  }
  it('Q1\'s bot, following only the fix, clears D2 raid 1 within 4 tries', async () => {
    for (const seed of ['q1-baseline', 'h1-a', 'h1-b']) {
      const r = await toD2Loss(seed);
      expect(r.won, seed).toBe(true);
      expect(r.tries, seed).toBeLessThanOrEqual(4);
    }
  });
  it('a loss with gold to spend offers training the whole company in one tap (or training to the cap and promotion)', async () => {
    const { firstLoss } = await toD2Loss();
    expect(firstLoss).toBeTruthy();
    const rows = getStronger(firstLoss!, 2);
    expect(rows[0]!.kind === 'train' || rows[0]!.kind === 'promote', rows.map(a => a.title).join(' | ')).toBe(true);
    expect(rows[0]!.title).toMatch(/Train your company|Train to the cap and file for promotion/);
  });
  it('after a loss, What should I do next? starts with that fix; Go applies it', async () => {
    const { nextSteps } = await import('../src/v04/engine/nextStep');
    const { firstLoss } = await toD2Loss();
    const row = nextSteps(firstLoss!, 0, '2026-12-26', 4)[0]!;
    expect(row.id).toMatch(/^advice:/);
    expect('apply' in row.go).toBe(true);
    expect(row.apply!(firstLoss!).gold).toBeLessThan(firstLoss!.gold);
  });
  it('when the odds are Long, the statement\'s Why names the strength gap and the fix', async () => {
    const { lossReason } = await import('../src/v04/ui/juice/statement');
    const { strengthGap } = await import('../src/v04/engine/advice');
    const { firstLoss } = await toD2Loss();
    const gap = strengthGap(firstLoss!, 2);
    expect(['well above', 'about 2×', 'just above']).toContain(gap);
    // H1 (h1-017, Q1-032): a band, never a raw ratio such as "20×".
    expect(lossReason(firstLoss!, firstLoss!.lastOutcome!, null)).toMatch(/^Why: they're (well above|about 2×|just above) your crew's strength\. The biggest fix right now: /);
  });
  it('the supervisor row\'s Go makes the Interim Supervisor permanent', async () => {
    const { nextSteps } = await import('../src/v04/engine/nextStep');
    const { isInterim } = await import('../src/v04/engine/firstSession');
    const c0 = newPlayerCompany('h1-interim');
    const d1 = { ...c0.dungeons[0]!, cleared: true, manager: { level: 1, interim: true, since: 0 } } as CompanyState['dungeons'][number];
    const c: CompanyState = { ...c0, dungeons: [d1] };
    expect(isInterim(c.dungeons[0]!)).toBe(true);
    const row = nextSteps(c, 1e12, '2026-12-26', 12).find(s => s.id.startsWith('supervisor-permanent:'));
    expect(row, 'the cleared D1 has its Interim Supervisor waiting to be made permanent').toBeTruthy();
    expect('apply' in row!.go).toBe(true);
    expect(isInterim(row!.apply!(c).dungeons[0]!)).toBe(false);
  });
});

// H1 (20261226-claude-h1-013, the lead's ruling): when no affordable fix lifts the odds above Long, the honest line
// names the nearest real path, priced: training (gold, minutes to earn it) or promotion.
describe('strengthNote', () => {
  it('a normal-build D1 loss with Long odds gets a concrete line; a state that is not Long gets none', async () => {
    const { nextRaidOdds, oddsBand } = await import('../src/v04/engine/advice');
    const { strengthNote } = await import('../src/v04/engine/strengthNote');
    // v0.36.1: a normal build, so the Dungeon 1 walkthrough (live, which stages D1's raids) is off for this case.
    const { featureOn, setFeature } = await import('../src/v04/engine/features');
    const was = featureOn('intro'); setFeature('intro', false);
    try {
    let c = newPlayerCompany('h1-e'), seen = 0;
    for (let k = 0; k < 8 && !c.dungeons[0]!.cleared; k++) {
      const r = playRaid(c, 1); c = r.company;
      if (!r.won) {
        const note = strengthNote(c, 1), odds = nextRaidOdds(c, 1)!;
        if (oddsBand(odds.win) > 0) expect(note).toBeNull();
        if (note) {
          seen += 1;
          expect(note.line).toMatch(/^Long odds (with any fix you can afford\. Train (your company \+\d+ levels|\w+ \+\d+) \([\d,.]+K? gold\), or earn it in about \d+ min\.|as you stand\. .+ lifts them\.|even with every training level at Rank \d+\. .+)$/);
          if (note.path) { expect(note.path.gold).toBeGreaterThan(0); expect(note.path.minutes).toBeGreaterThanOrEqual(0); }
        }
        const top = getStronger(c, 1)[0]; if (top && top.kind !== 'replay') c = top.apply(c);
      }
      c = dismissOutcome(c);
    }
    expect(seen).toBeGreaterThan(0);
    expect(strengthNote(newPlayerCompany('h1-e'), 1)).toBeNull(); // the teaching raid: not Long odds
    } finally { setFeature('intro', was); }
  });
});

// H1 (h1-017, Q1-033, the lead's ruling): with no lost raid waiting, free fixes that add power come before paid ones
// (Q1 saw "Hire a monster · 98 gold" above "Post all 11 idle monsters · Free" right after a promotion).
describe('no loss waiting: free power first', () => {
  it('a fresh preview company through D2: at every state with no loss waiting, free power fixes come before paid ones', async () => {
    const { FEATURES, setFeature } = await import('../src/v04/engine/features');
    const { relocateSource, relocateTeam } = await import('../src/v04/engine/staffing');
    for (const id of Object.keys(FEATURES) as (keyof typeof FEATURES)[]) setFeature(id, true);
    try {
      let c = newPlayerCompany('q1-baseline'), checked = 0;
      for (let k = 0; k < 24; k++) {
        const n = c.dungeons.at(-1)!.n; if (n >= 3) break;
        const from = relocateSource(c, n); if (from !== null) c = relocateTeam(c, from, n, 0);
        const r = playRaid(c, n); c = r.company;
        if (!r.won) { const top = getStronger(c, n)[0]; if (top && top.kind !== 'replay') c = top.apply(c); }
        c = dismissOutcome(c);
        const rows = getStronger(c, c.dungeons.at(-1)!.n, 8).filter(a => a.kind !== 'replay');
        const lastFree = rows.map((a, i) => (!a.cost && a.gainPct > 0 ? i : -1)).reduce((m, i) => Math.max(m, i), -1);
        const firstPaid = rows.findIndex(a => !!a.cost);
        if (lastFree >= 0 && firstPaid >= 0) { checked += 1; expect(lastFree, `raid ${k + 1}: ${rows.map(a => a.title).join(' | ')}`).toBeLessThan(firstPaid); }
      }
      expect(checked).toBeGreaterThan(0);
    } finally {
      for (const id of Object.keys(FEATURES) as (keyof typeof FEATURES)[]) setFeature(id, null);
    }
  });
});
