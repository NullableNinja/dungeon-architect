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
    if (r.won < r.raids) { expect(r.weak).toBe('final'); expect(r.line).toMatch(/^You hold \d+ of 16 test raids\. In the other \d+, the party reaches the Final boss with \d+% health and beats it\.$/); }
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
