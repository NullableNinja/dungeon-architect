// H1 (20261226-claude-h1-022, the lead's ruling on Tommy's approved navigation case study): one next-task engine behind
// GO, the Now card, What-next, the in-tray and the fix dock. Ranked: resume a raid · the loss fix · on Risky a free
// power fix, then the best fix · claimables · the best one-tap upgrade · start the next raid.
// @ts-ignore -- Node built-ins for the fixtures; the browser project has no Node types.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lossFix } from '../src/v04/engine/advice';
import { nextTask, setTaskSource, type TaskTier } from '../src/v04/engine/nextTask';
import { setOddsBudget } from '../src/v04/engine/odds';
import { dismissOutcome } from '../src/v04/engine/raid';
import { decodeSave } from '../src/v04/engine/save';
import { staffAll } from '../src/v04/engine/staffing';
import { uxNextTask } from '../src/v04/ui/ux2/nowSteps';
import { stepTarget } from '../src/v04/ui/help/runStep';
import { visitReadyToFile } from '../src/v04/engine/siteVisitSave';
import type { CompanyState } from '../src/v04/engine/company';

const NOW = Date.UTC(2026, 11, 26, 12), TODAY = '2026-12-26';
const load = (f: string) => decodeSave(readFileSync(`tests/fixtures/saves/${f}.json`, 'utf8'))!;
const TIERS: TaskTier[] = ['resume', 'loss', 'risky', 'claim', 'upgrade', 'raid'];
const SAVES: string[] = (readdirSync('tests/fixtures/saves') as string[]).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, '')).sort();

describe('nextTask on every golden save', () => {
  it.each(SAVES)('%s: ranked by tier, unique, runnable, cached', (f: string) => {
    const c = load(f);
    const list = nextTask(c, NOW, TODAY, 3);
    expect(list.length, 'GO always has a task').toBeGreaterThan(0);
    expect(list.length).toBeLessThanOrEqual(3);
    const tiers = list.map(t => TIERS.indexOf(t.tier));
    expect([...tiers].sort((a, b) => a - b), 'in rank order').toEqual(tiers);
    expect(new Set(list.map(t => t.id)).size, 'no task twice').toBe(list.length);
    for (const t of list) {
      expect(t.title.length, t.id).toBeGreaterThan(0);
      expect(t.sub.length, t.id).toBeGreaterThan(0);
      expect(t.text).toBe(t.title);
      if ('apply' in t.go) { expect(t.apply, `${t.id} does it in one tap`).toBeTypeOf('function'); expect(() => t.apply!(c)).not.toThrow(); }
    }
    expect(nextTask(c, NOW, TODAY, 3), 'cached per state').toBe(list);
    if (c.raid) expect(list[0]).toMatchObject({ id: 'resume-raid', tier: 'resume', go: { resume: true } });
    else expect(list.some(t => t.id === 'resume-raid')).toBe(false);
    const ux = uxNextTask(c, NOW, TODAY, 3);
    expect(ux.map(t => t.tier)).toEqual(list.map(t => t.tier));
  });
});

describe('the rules', () => {
  it('after a loss (8 h, the report up or filed), the first task is the statement\'s fix', () => {
    const c = load('8h');
    expect(c.lastOutcome && !c.lastOutcome.won).toBe(true);
    for (const x of [c, { ...dismissOutcome(c), lossStreak: 1 }]) { // a real loss sets lossStreak (this fixture predates it)
      const [first] = nextTask(x, NOW, TODAY);
      expect(first).toMatchObject({ tier: 'loss', title: lossFix(x)!.title, go: { apply: true } });
    }
  });
  it('Risky with a free power fix listed: that fix comes first, ahead of a paid best fix and of Collect (1 h)', () => {
    const c: CompanyState = { ...staffAll(load('1h')).company, lastOutcome: null, lossStreak: 0, gold: 5000 };
    const list = nextTask(c, NOW, TODAY);
    expect(list[0]!.tier).toBe('risky');
    expect(list[0]!.free, `${list[0]!.id} is free`).toBe(true);
    const collect = list.findIndex(t => t.id === 'collect');
    if (collect >= 0) expect(collect).toBeGreaterThan(0);
  });
  it('a fresh company: the empty boss room (Risky) leads; Defend is offered last when there is room', () => {
    const list = nextTask(load('fresh'), NOW, TODAY, 3);
    expect(list[0]!.tier).toBe('risky');
    expect(list[0]!.id).toMatch(/^boss-desk:|^free-hire|^post-idle/);
    const big = nextTask(load('fresh'), NOW, TODAY, 6);
    expect(big.at(-1)!.tier === 'raid' || big.length === 6).toBe(true);
  });
  it('the Director\'s Chair is a chore, never the Risky pick (the lead\'s ruling; 20 h used to lead with it)', () => {
    // The rule does not depend on the odds, so the sweep reads them as the browser does (deferred: no scratch raids),
    // which keeps it fast as fixtures grow (DEMO-1: 5.4 s with E9's roster when every save played full odds).
    setOddsBudget(0);
    try {
      for (const f of SAVES) {
        const list = nextTask(load(f), NOW, TODAY, 6);
        for (const t of list) if (t.id.startsWith('chair:')) expect(t.tier, f).toBe('claim');
      }
    } finally { setOddsBudget(null); }
    const h20 = nextTask(load('20h'), NOW, TODAY); // 20 h with its full odds read: Risky, and still not the Chair
    expect(h20[0]!.id.startsWith('chair:'), `20 h leads with ${h20[0]!.id}`).toBe(false);
  });
  it('a Competitor Analysis Field Report waiting: File the report is claimable, and goes to the Tavern (S5, the lead)', () => {
    const c = load('v022-visit-over');
    expect(visitReadyToFile(c), 'the fixture has a report to file').toBe(true);
    const list = nextTask(c, NOW, TODAY, 6);
    const file = list.find(t => t.id === 'file-report');
    expect(file, list.map(t => t.id).join(', ')).toMatchObject({ title: 'File the report', tier: 'claim', free: true, go: { place: 'tavern' } });
    expect(stepTarget(file!)).toEqual({ room: 'tavern' });
    for (const f of ['8h', '20h']) expect(nextTask(load(f), NOW, TODAY, 6).some(t => t.id === 'file-report'), f).toBe(visitReadyToFile(load(f)));
  });
  it('nothing urgent: Defend is still a task (GO never goes blank)', () => {
    for (const f of ['v022-40h', 'state-buyout']) {
      const list = nextTask(load(f), NOW, TODAY, 6);
      if (!load(f).raid) expect(list.some(t => t.tier === 'raid' || t.tier === 'upgrade' || t.tier === 'claim'), f).toBe(true);
    }
  });
});

// H1 (20261227-claude-h1-027, the lead via E9): a lazily loaded source (leapfrog's Market Research clearance, behind its
// switch) can add one task; it ranks first among the upgrades, ahead of Defend, and can retire the paid upgrade row.
describe('a registered task source (leapfrog)', () => {
  it('its row leads the upgrade tier and goes to the Tavern; replacesPaid drops the paid upgrade; null adds nothing', () => {
    const c = load('20h');
    const before = nextTask(c, NOW, TODAY, 10);
    const row = { id: 'market-research', title: 'Market Research: rival level 4', sub: 'Expansion on hold', why: 'Expansion on hold: clear rival level 4 for Market Research', go: { place: 'tavern' as const } };
    setTaskSource(x => (x === c ? row : null));
    try {
      const keep = nextTask(c, NOW, TODAY, 10);
      expect(keep.slice(keep.findIndex(t => t.id === row.id) + 1).some(t => t.id.startsWith('advice:')), 'control: without replacesPaid the paid fix is listed').toBe(true);
      setTaskSource(x => (x === c ? { ...row, replacesPaid: true } : null));
      const list = nextTask(c, NOW, TODAY, 10);
      const i = list.findIndex(t => t.id === 'market-research');
      expect(i, list.map(t => t.id).join(', ')).toBeGreaterThanOrEqual(0);
      expect(list[i]).toMatchObject({ tier: 'upgrade', title: 'Market Research: rival level 4', sub: 'Expansion on hold', go: { place: 'tavern' }, free: true });
      expect(list.slice(i + 1).filter(t => t.id.startsWith('advice:')), 'no paid fix after it (a Branch buy is income, it stays)').toHaveLength(0);
      expect(list.slice(0, i).every(t => t.tier !== 'upgrade' && t.tier !== 'raid'), 'first among the upgrades').toBe(true);
      expect(nextTask(load('8h'), NOW, TODAY, 6).some(t => t.id === 'market-research'), 'null for other states').toBe(false);
    } finally { setTaskSource(null); }
    expect(nextTask(c, NOW, TODAY, 10).map(t => t.id)).toEqual(before.map(t => t.id));
  });
});

// H1 (20261227-claude-h1-029, the lead: "one source, even where they agree today"): every next-step surface reads
// nextTask. The engine's nextSteps is nextTask's input, never a screen's.
describe('nextTask is the one ranking source for the screens', () => {
  it('no UI file ranks with nextSteps / uxNextSteps (Statement\'s loss dock, the Shift report, the Now card, What-next)', () => {
    const files: string[] = [];
    const walk = (d: string) => { for (const e of readdirSync(d, { withFileTypes: true }) as { name: string; isDirectory(): boolean }[]) { const p = `${d}/${e.name}`; if (e.isDirectory()) walk(p); else if (/\.tsx?$/.test(e.name)) files.push(p); } };
    walk('src/v04/ui');
    const offenders = files.filter(f => f !== 'src/v04/ui/ux2/nowSteps.ts' && /\b(uxNextSteps|nextSteps)\s*\(/.test(readFileSync(f, 'utf8')));
    expect(offenders).toEqual([]);
  });
});

// H1 (20261227-claude-h1-030, S5 for K1's Phase 3.3): the Board Meeting's rows from the old in-tray are claimables in
// nextTask, so Head Office's tray (now uxNextTask) and GO keep them: a letter awaiting an answer, sealed envelopes.
describe('the Board Meeting in the claim tier', () => {
  it('sealed envelopes (opened in place) and a letter awaiting an answer (the Notice Board) are claimable', () => {
    const base = load('20h');
    const held: CompanyState = { ...base, boardMeeting: { held: 2, nextAt: null, opened: 0, offer: null, active: null } };
    const env = nextTask(held, NOW, TODAY, 8).find(t => t.id === 'board-envelope');
    // h1-031 (Q3's B1): GO opens the envelope in place (go-there only looped on the Notice Board)
    expect(env, nextTask(held, NOW, TODAY, 8).map(t => t.id).join(', ')).toMatchObject({ title: 'Open 2 sealed envelopes', tier: 'claim', free: true, go: { apply: true } });
    const letter: CompanyState = { ...base, boardMeeting: { held: 0, nextAt: null, opened: 1, offer: ['overtime', 'lean_quarter', 'soul_audit'], active: null } };
    const ans = nextTask(letter, NOW, TODAY, 8).find(t => t.id === 'board-letter');
    expect(ans).toMatchObject({ title: 'Answer the Board\'s letter', tier: 'claim', go: { place: 'notices' } });
    expect(stepTarget(ans!)).toEqual({ room: 'notices' });
    expect(nextTask(letter, NOW, TODAY, 8).some(t => t.id === 'board-envelope')).toBe(false);
  });
});
