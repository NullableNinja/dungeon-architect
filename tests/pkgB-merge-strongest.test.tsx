import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { decodeSave } from '../src/v04/engine/save';
import type { CompanyState } from '../src/v04/engine/company';
import { autoMergeMonsters, mergeLedger, monsterPower } from '../src/v04/engine/staffing';
import { AutoMergeButton } from '../src/v04/ui/StaffingPlan';
import type { Act } from '../src/v04/ui/act';
import { V2_ACTIVE } from './econGate';

/**
 * Package B merge rule, approved by the lead (docs/43 decisions log, "keep the strongest"): auto-merge keeps the
 * strongest monster of each three (by the PWR the game shows, monsterPower), not the highest level. On the 8 h golden
 * save the old rule let a stronger monster leave in 5 of 6 Mergers and fed Velvet, the company's strongest, to Larry.
 */
const act: Act = () => {};
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'))!;
const c8 = { ...load('8h'), gold: 1e7 }; // every Merger can be paid for

describe('Package B: auto-merge keeps the strongest', () => {
  it.skipIf(V2_ACTIVE)('no Merger lets a stronger monster leave (8 h golden save)', () => {
    const { merges } = autoMergeMonsters(c8);
    expect(merges).toHaveLength(6);
    for (const m of merges) for (const p of m.donorPowers!) expect(p).toBeLessThanOrEqual(m.keepPower!);
    expect(mergeLedger(c8).strongerLeave).toBe(0);
  });
  it.skipIf(V2_ACTIVE)('Velvet, the company\u2019s strongest monster, stays and is not fed to Larry', () => {
    const strongest = [...c8.monsters].sort((a, b) => monsterPower(c8, b) - monsterPower(c8, a))[0]!;
    expect(strongest.name).toBe('Velvet');
    const { merges, company } = autoMergeMonsters(c8);
    expect(merges.some(m => m.donors.some(d => d.uid === strongest.uid))).toBe(false);
    expect(company.monsters.some(m => m.uid === strongest.uid)).toBe(true);
    expect(merges.some(m => m.keep.uid === strongest.uid)).toBe(true);
  });
  it.skipIf(V2_ACTIVE)('the kept monster still takes the highest level of the three, and crew power falls less than under the old rule', () => {
    const L = mergeLedger(c8);
    for (const m of L.merges) expect(m.level).toBe(Math.max(m.keep.level, ...m.donors.map(d => d.level)));
    // Old rule (highest level kept): 48,682 → 29,337 PWR (−40%).
    expect(L.powerAfter).toBeGreaterThan(29_337);
    expect(L.leave).toBe(12);
  });
  it.skipIf(V2_ACTIVE)('the merge preview reflects it: no "is stronger" warning, and the sheet says the strongest stays', () => {
    const html = renderToStaticMarkup(<AutoMergeButton company={c8} act={act} onNotice={() => {}} initialOpen />);
    expect(html).not.toContain('is stronger');
    expect(html).not.toContain('are stronger');
    expect(html).toContain('The strongest of the three stays');
    expect(html).toContain('Velvet stays');
  });
});
