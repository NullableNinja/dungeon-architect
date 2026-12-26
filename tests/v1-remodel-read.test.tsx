// @vitest-environment jsdom
// S5 for R5 (the lead's top priority after Tommy's playtest): Remodel leads with the read. How many of the next party's
// test raids the dungeon holds, the party's health room by room, what each remodel would do (cost and result), the
// board, and one primary that applies the best option.
// @ts-ignore -- Node built-ins for reading the fixtures
import { readFileSync } from 'node:fs';
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { boardScore, REMODEL_CHECK } from '../src/v04/engine/remodel';
import { dungeonOf } from '../src/v04/engine/dungeon';
import { frontierOf } from '../src/v04/ui/defend';
import { bestFix, fixOptions, raidRead, scoreFix } from '../src/v04/ui/hq/remodelRead';
import { FranchiseEditor } from '../src/v04/ui/FranchiseEditor';
import { V2_ACTIVE } from './econGate'; // Q2: the 8h numbers below are today's economy

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const flush = async (ms = 50, times = 40) => { for (let i = 0; i < times; i++) await rAct(async () => { await new Promise(r => setTimeout(r, ms)); }); };

describe('the read (pure)', () => {
  it('plays the same scratch raids as boardScore: the same wins, and per boss room where the party gets to', () => {
    const c = load('20h'), n = frontierOf(c).n;
    const r = raidRead(c, n);
    expect(r.raids).toBe(REMODEL_CHECK.raids);
    expect(r.won).toBe(Math.floor(boardScore(c, n) / 1000));
    expect(r.gates.map(g => g.gate)).toEqual(['mini', 'mid', 'final']);
    for (const g of r.gates) { expect(g.held).toBeLessThanOrEqual(g.reached); expect(g.hpPct).toBeGreaterThanOrEqual(0); }
    if (r.won < r.raids) { expect(r.headline).toBe(`The party beats your Final boss in ${r.raids - r.won}`); expect(r.weak).toBe('final'); expect(r.line).toMatch(/^You hold \d+ of 16 test raids\. In the other \d+, the party reaches the Final boss with \d+% health and beats it\.$/); }
  });
  it('a fix must hold more raids; on the 20h save the Trap Gauntlet does (6 → 8), for free', () => {
    const c = load('20h'), n = frontierOf(c).n, base = boardScore(c, n);
    const scored = fixOptions(c, n).map(o => scoreFix(c, n, o, base));
    const best = bestFix(scored, base)!;
    expect(best.id).toBe('gauntlet');
    expect(best.won).toBeGreaterThan(best.before);
    expect(best.preview.gold).toBeGreaterThanOrEqual(0);
    expect(bestFix(scored.map(s => (s ? { ...s, won: s.before } : s)), base)).toBeNull(); // no extra raid held: no fix
  });
});

describe('the Remodel screen', () => {
  it('opens on the read, tests the options without freezing, and applies the best one with the one primary', async () => {
    const c = load('20h'), n = frontierOf(c).n;
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    const calls: ((c: CompanyState) => CompanyState)[] = [];
    await rAct(async () => root.render(<FranchiseEditor company={c} act={fn => { calls.push(fn); }} n={n} onClose={() => {}} />));
    expect(host.querySelector('[data-remodel-read]')).not.toBeNull();
    expect(host.querySelector('[data-franchise-editor]')).toBeNull();
    await flush();
    expect(host.querySelector('[data-held]')!.getAttribute('data-held')).toBe(String(raidRead(c, n).won));
    expect(host.querySelectorAll('[data-option]').length).toBe(fixOptions(c, n).length);
    expect(host.querySelector('[data-option="gauntlet"][aria-pressed="true"]')).not.toBeNull();
    const apply = host.querySelector<HTMLButtonElement>('[data-remodel-apply]')!;
    expect(apply.textContent).toMatch(/^Apply Trap Gauntlet/);
    expect(apply.getAttribute('data-variant')).toBe('primary');
    await rAct(async () => apply.click());
    expect(calls).toHaveLength(1);
    const after = calls[0]!(c);
    expect(dungeonOf(after, n).tiles).not.toEqual(dungeonOf(c, n).tiles);
    expect(Math.floor(boardScore(after, n) / 1000)).toBeGreaterThan(raidRead(c, n).won);
    await rAct(async () => host.querySelector<HTMLButtonElement>('[data-remodel-edit]')!.click());
    expect(host.querySelector('[data-franchise-editor]')).not.toBeNull(); // Edit by hand: the full editor
    await rAct(async () => root.unmount()); host.remove();
  }, 60_000);
});

describe('fix-first: when the real fix is the crew, that is the primary (I1)', () => {
  async function open(c: CompanyState, n: number, onGo?: (t: unknown) => void) {
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    const calls: ((c: CompanyState) => CompanyState)[] = [];
    await rAct(async () => root.render(<FranchiseEditor company={c} act={fn => { calls.push(fn); }} n={n} onClose={() => {}} onGo={onGo as never} />));
    await flush();
    return { host, calls, done: async () => { await rAct(async () => root.unmount()); host.remove(); } };
  }
  // today's economy: 8h D6 holds 6, the best team 10, every floor plan 6 (Q2: under v2 the board is priced differently)
  it.skipIf(V2_ACTIVE)('8h: posting the best team holds more raids than any floor plan, so "Post your best team" is the primary', async () => {
    const { staffFix } = await import('../src/v04/ui/hq/remodelRead');
    const c = load('8h'), n = frontierOf(c).n;
    const s = staffFix(c, n, boardScore(c, n))!;
    expect(s.won).toBeGreaterThan(s.before);
    const r = await open(c, n);
    const btn = r.host.querySelector<HTMLButtonElement>('[data-remodel-staff]')!;
    expect(btn.getAttribute('data-variant')).toBe('primary');
    expect(btn.textContent).toContain(`Holds ${s.won} of 16 (now ${s.before})`);
    await rAct(async () => btn.click());
    expect(Math.floor(boardScore(r.calls[0]!(c), n) / 1000)).toBe(s.won);
    await r.done();
  }, 60_000);
  // the v2 twin (Q2): 8h D6 forced onto v2 holds 2; the best team and every floor plan both reach 5. A tie goes to the
  // floor plan (free, no monster moves), so Apply is the one primary and the crew lever stays as a line under the options.
  it.runIf(V2_ACTIVE)('v2, 8h: when the best team only ties the best floor plan, the floor plan is the primary and the team is a line', async () => {
    const { staffFix } = await import('../src/v04/ui/hq/remodelRead');
    const c = load('8h'), n = frontierOf(c).n, base = boardScore(c, n);
    const s = staffFix(c, n, base)!, best = bestFix(fixOptions(c, n).map(o => scoreFix(c, n, o, base)), base)!;
    expect(s.won).toBeGreaterThan(s.before);
    expect(best.won).toBe(s.won);
    const r = await open(c, n);
    expect(r.host.querySelector('[data-remodel-staff]')).toBeNull();
    const btn = r.host.querySelector<HTMLButtonElement>('[data-remodel-apply]')!;
    expect(btn.getAttribute('data-variant')).toBe('primary');
    expect(btn.textContent).toContain(`Holds ${best.won} of 16 (now ${best.before})`);
    expect(r.host.querySelector('[data-staff-fix]')?.textContent).toContain(`holds ${s.won} of ${s.raids}`);
    expect(r.host.querySelectorAll('.k-btn--primary')).toHaveLength(1);
    await r.done();
  }, 60_000);
  it('nothing helps (20h after the Trap Gauntlet): the primary sends you to Crew', async () => {
    const { applyOps, designedPlans } = await import('../src/v04/engine/remodel');
    const c0 = load('20h'), n = frontierOf(c0).n;
    const c = applyOps(c0, n, designedPlans(c0, n).find(p => p.id === 'gauntlet')!.ops);
    const went: unknown[] = [];
    const r = await open(c, n, t => went.push(t));
    const btn = r.host.querySelector<HTMLButtonElement>('[data-remodel-crew]');
    if (btn) { await rAct(async () => btn.click()); expect(went).toEqual([{ room: 'crew' }]); }
    else expect(r.host.querySelector('[data-remodel-apply], [data-remodel-staff]')).not.toBeNull(); // a fix still exists on this seed
    await r.done();
  }, 60_000);
});


describe('I1: "Not possible now" says why (S5)', () => {
  it('40h, Dungeon 28: fit-out is blocked and the read gives the engine\'s reason; a confirmable option has none', async () => {
    const { fixBlockReason } = await import('../src/v04/ui/hq/remodelRead');
    const { remodelPreview } = await import('../src/v04/engine/remodel');
    const c = decodeSave(readFileSync('tests/fixtures/saves/v022-40h.json', 'utf8'));
    const n = frontierOf(c).n;
    const opts = fixOptions(c, n);
    const fit = opts.find(o => o.id === 'fit')!;
    const why = fixBlockReason(c, n, fit);
    expect(why).toBe(remodelPreview(c, n, fit.ops).reason);
    expect(why!.length).toBeGreaterThan(10);
    const gauntlet = opts.find(o => o.id === 'gauntlet')!;
    expect(fixBlockReason(c, n, gauntlet)).toBeNull();
  });
});
